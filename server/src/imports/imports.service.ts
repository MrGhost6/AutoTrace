import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DeepPartial } from 'typeorm';
import * as ExcelJS from 'exceljs';
import { unlinkSync } from 'fs';
import AdmZip = require('adm-zip');
import { ImportLog } from './entities/import-log.entity';
import { ImportData } from './entities/import-data.entity';
import { Vehicle } from '../vehicles/entities/vehicle.entity';
import { VehicleMovement } from '../vehicles/entities/vehicle-movement.entity';
import { FileTypeConfig, SheetConfig } from './configs/types';
import { achatConfig } from './configs/achat.config';
import { mvtFiatConfig } from './configs/mvt-fiat.config';
import { stockConfig } from './configs/stock.config';
import { NotificationsService } from '../notifications/notifications.service';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { Employee } from '../employees/employee.entity';
import { Department, Role } from '../departments/department.entity';
import { CatalogService } from '../catalog/catalog.service';
import { VehicleCatalog } from '../catalog/entities/catalog.entity';

const BATCH_SIZE = 500;

function getWorkbookMetadata(filePath: string): { sheetNames: string[] } {
  const zip = new AdmZip(filePath);
  const workbookXml = zip.readAsText('xl/workbook.xml', 'utf8');
  const sheetNames: string[] = [];
  const sheetRegex = /<sheet[^>]*name="([^"]+)"/gi;
  let match;
  while ((match = sheetRegex.exec(workbookXml)) !== null) {
    sheetNames.push(match[1].trim());
  }
  return { sheetNames };
}

@Injectable()
export class ImportsService {
  constructor(
    @InjectRepository(ImportLog)
    private readonly importLogRepo: Repository<ImportLog>,
    @InjectRepository(ImportData)
    private readonly importDataRepo: Repository<ImportData>,
    @InjectRepository(Vehicle)
    private readonly vehicleRepo: Repository<Vehicle>,
    @InjectRepository(VehicleMovement)
    private readonly movementRepo: Repository<VehicleMovement>,
    @InjectRepository(Employee)
    private readonly employeeRepo: Repository<Employee>,
    @InjectRepository(Department)
    private readonly departmentRepo: Repository<Department>,
    private readonly notifications: NotificationsService,
    private readonly catalogService: CatalogService,
    private readonly activityLog: ActivityLogsService,
  ) {}

  private extractHeaderValues(row: any): string[] {
    const values: any[] = Array.isArray(row.values) ? row.values : (row.values ? Object.values(row.values) : []);
    if (!values || values.length === 0) return [];
    const headers: string[] = [];
    for (let i = 1; i < values.length; i++) {
      const raw = values[i];
      const str = this.cellValue(raw);
      const header = str
        ? str
            .trim()
            .toUpperCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^A-Z0-9]+/g, '_')
            .replace(/^_|_$/g, '')
        : `COL${i}`;
      headers.push(header);
    }
    return headers;
  }

  async importAchat(filePath: string, fileName: string, employeeId?: number, departmentId?: number) {
    return this.importWorkbook(filePath, fileName, 'ACHAT', employeeId, departmentId);
  }

  async importMvtFiat(filePath: string, fileName: string, employeeId?: number, departmentId?: number) {
    return this.importWorkbook(filePath, fileName, 'MVT_FIAT', employeeId, departmentId);
  }

  async importStock(filePath: string, fileName: string, employeeId?: number, departmentId?: number) {
    return this.importWorkbook(filePath, fileName, 'STOCK', employeeId, departmentId);
  }

  async uploadWorkbook(filePath: string, fileName: string, employeeId?: number, departmentId?: number) {
    const { sheetNames } = getWorkbookMetadata(filePath);
    const upperNames = sheetNames.map((n) => n.trim().toUpperCase());

    if (upperNames.some((n) => n.includes('STOCK')) && upperNames.some((n) => n.includes('DYN'))) {
      return this.importCombinedWorkbook(filePath, fileName, employeeId, departmentId);
    }

    // Lightweight: read only the first row of the first sheet via streaming
    const headerReader = new ExcelJS.stream.xlsx.WorkbookReader(filePath, {});
    let headers: string[] = [];
    for await (const wsReader of headerReader) {
      for await (const row of wsReader) {
        headers = this.extractHeaderValues(row);
        break;
      }
      break;
    }

    if (headers.length === 0) {
      throw new BadRequestException('Le fichier Excel est vide.');
    }

    const fileType = this.detectImportType(headers);

    switch (fileType) {
      case 'ACHAT':
        return this.importWorkbook(filePath, fileName, 'ACHAT', employeeId, departmentId);
      case 'MVT_FIAT':
        return this.importWorkbook(filePath, fileName, 'MVT_FIAT', employeeId, departmentId);
      case 'STOCK':
        return this.importWorkbook(filePath, fileName, 'STOCK', employeeId, departmentId);
    }
  }

  private detectImportType(headers: string[]): 'ACHAT' | 'MVT_FIAT' | 'STOCK' {
    const upper = headers.map((h) => h.toUpperCase());

    const hasAchatMarker =
      upper.some((h) => h.includes('COMMANDE')) ||
      upper.some((h) => h.includes('DATE_AFFECTATION'));
    const hasMvtMarker =
      upper.some((h) => h.includes('WAREHOUSE')) ||
      upper.some((h) => h.includes('DESTINATION'));
    const hasStockMarker =
      upper.some((h) => h.includes('N_SERIE') || h.includes('N_SERIE')) &&
      (upper.some((h) => h.includes('SITE')) ||
        upper.some((h) => h.includes('STATUT')));

    if (hasAchatMarker) return 'ACHAT';
    if (hasMvtMarker) return 'MVT_FIAT';
    if (hasStockMarker) return 'STOCK';

    throw new BadRequestException(
      'Impossible de détecter le type de fichier. Vérifiez que le fichier correspond à un format Achat, MVT FIAT ou Stock.',
    );
  }

  private async importWorkbook(
    filePath: string,
    fileName: string,
    fileType: 'ACHAT' | 'MVT_FIAT' | 'STOCK',
    employeeId?: number,
    departmentId?: number,
  ) {
    const start = Date.now();

    const fileConfig: FileTypeConfig =
      fileType === 'ACHAT' ? achatConfig : fileType === 'MVT_FIAT' ? mvtFiatConfig : stockConfig;

    const importLog = await this.importLogRepo.save({
      file_name: fileName,
      file_type: fileType,
      status: 'PROCESSING',
    });

    try {
      await this.deletePreviousData(fileName, fileType);

      let totalRows = 0;
      let sheetCount = 0;
      const details: Record<string, number> = {};
      const allAffectedVins = new Set<string>();

      const stockColorGroups = new Map<string, Map<string, number>>();
      const stockGroupSamples = new Map<string, { brand: string; model: string; version: string }>();

      const reader = new ExcelJS.stream.xlsx.WorkbookReader(filePath, {});

      for await (const worksheetReader of reader) {
        sheetCount++;
        const sheetName = (worksheetReader as any).name || `Sheet${sheetCount}`;
        console.log(`\n====== Feuille: ${sheetName} ======`);
        const sheetConfig = fileConfig.sheets.find((s) =>
          s.matchSheet(sheetName),
        );

        // Read header row
        let headers: string[] = [];
        let headerRead = false;

        // Color map indices (for STOCK)
        let brandIdx: number | null = null;
        let modelIdx: number | null = null;
        let versionIdx: number | null = null;
        let colorIdx: number | null = null;

        const rawBatch: DeepPartial<ImportData>[] = [];
        const movementBatch: DeepPartial<VehicleMovement>[] = [];
        let sheetRows = 0;
        let structuredRows = 0;

        for await (const row of worksheetReader) {
          if (!headerRead) {
            headers = this.extractHeaderValues(row);
            headerRead = true;

            if (headers.length === 0) {
              console.log(`  Aucun en-tete trouve.`);
              break;
            }

            if (fileType === 'STOCK') {
              const colorAliases = ['COL_EXT', 'COULEUR_EXT', 'COULEUR_EXTERIEURE', 'COLORIS_EXT', 'TEINTE', 'PEINTURE'];
              brandIdx = this.findFirstHeaderIndex(headers, ['MARQUE', 'BRAND', 'MAKE']);
              modelIdx = this.findFirstHeaderIndex(headers, ['MODELE', 'MODEL']);
              versionIdx = this.findHeaderIndex(headers, 'VERSION');
              colorIdx = this.findFirstHeaderIndex(headers, colorAliases);
            }
            continue;
          }

          // Data row
          const rowData: Record<string, unknown> = {};
          const valuesArr: any[] = Array.isArray(row.values) ? row.values : (row.values ? Object.values(row.values) : []);
          let hasData = false;
          for (let col = 0; col < headers.length; col++) {
            const val = valuesArr[col + 1];
            if (val !== null && val !== undefined && val !== '') {
              hasData = true;
            }
            rowData[headers[col]] = val;
          }
          if (!hasData) continue;
          sheetRows++;

          // Raw data
          const rawColData: Record<string, string | null> = {};
          for (const [k, v] of Object.entries(rowData)) {
            rawColData[k] = this.cellValue(v);
          }
          rawBatch.push({
            import_id: importLog.id,
            file_name: fileName,
            sheet_name: sheetName,
            row_number: row.number,
            col_data: rawColData,
          });
          if (rawBatch.length >= BATCH_SIZE) {
            await this.importDataRepo.save(rawBatch);
            rawBatch.length = 0;
          }

          // Structured data
          if (sheetConfig) {
            const movements = await this.processSingleRow(rowData, headers, sheetConfig, allAffectedVins);
            for (const m of movements) {
              movementBatch.push(m);
              if (movementBatch.length >= 1000) {
                await this.movementRepo.save(movementBatch);
                movementBatch.length = 0;
              }
            }
            structuredRows++;
          }

          // STOCK color map
          if (fileType === 'STOCK' && brandIdx !== null && modelIdx !== null && versionIdx !== null && colorIdx !== null) {
            const brand = this.cellValue(rowData[headers[brandIdx]]);
            const model = this.cellValue(rowData[headers[modelIdx]]);
            const version = this.cellValue(rowData[headers[versionIdx]]);
            const color = this.cellValue(rowData[headers[colorIdx]]);
            if (brand && model && version && color) {
              const key = this.normalizeForCatalogKey(brand, model, version);
              let colors = stockColorGroups.get(key);
              if (!colors) {
                colors = new Map();
                stockColorGroups.set(key, colors);
                stockGroupSamples.set(key, { brand, model, version });
              }
              colors.set(color, (colors.get(color) ?? 0) + 1);
            }
          }
        }

        if (rawBatch.length > 0) {
          await this.importDataRepo.save(rawBatch);
        }
        if (movementBatch.length > 0) {
          await this.movementRepo.save(movementBatch);
        }

        console.log(`  Lignes lues: ${sheetRows}`);
        if (structuredRows > 0) {
          console.log(`  [OK] Lignes structurees traitees: ${structuredRows}`);
        }

        details[sheetName] = sheetRows;
        totalRows += sheetRows;
      }

      if (fileType === 'STOCK' && stockColorGroups.size > 0) {
        await this.computeAndStoreCatalogColorsFromMap(stockColorGroups, stockGroupSamples);
      }

      if (allAffectedVins.size > 0 && fileType !== 'STOCK') {
        await this.updateVehiclesCurrentState(allAffectedVins);
      }

      const duration = Date.now() - start;

      importLog.status = 'SUCCESS';
      importLog.rows_imported = totalRows;
      importLog.sheets_count = sheetCount;
      importLog.details = details;
      await this.importLogRepo.save(importLog);

      const summary = this.formatSummary(
        fileName,
        sheetCount,
        details,
        totalRows,
        duration,
      );
      console.log(summary);

      await this.sendImportNotifications(fileName, fileType, 'SUCCESS', totalRows);

      if (employeeId && departmentId) {
        await this.activityLog.log({
          employee_id: employeeId,
          department_id: departmentId,
          action: 'IMPORT_SUCCESS',
          details: { file_name: fileName, file_type: fileType, rows: totalRows },
        });
      }

      return { ...importLog, summary };
    } catch (error) {
      importLog.status = 'FAILED';
      await this.importLogRepo.save(importLog);
      await this.sendImportNotifications(fileName, fileType, 'FAILED', 0);

      if (employeeId && departmentId) {
        await this.activityLog.log({
          employee_id: employeeId,
          department_id: departmentId,
          action: 'IMPORT_FAILED',
          details: { file_name: fileName, file_type: fileType, error: (error as Error).message },
        });
      }

      throw error;
    } finally {
      try {
        unlinkSync(filePath);
      } catch {}
    }
  }

  // ---------------------------------------------------------------
  // COMBINED WORKBOOK (STOCK + DYN)
  // ---------------------------------------------------------------

  private async importCombinedWorkbook(
    filePath: string,
    fileName: string,
    employeeId?: number,
    departmentId?: number,
  ) {
    const start = Date.now();
    const fileType = 'STOCK';

    const importLog = await this.importLogRepo.save({
      file_name: fileName,
      file_type: fileType,
      status: 'PROCESSING',
    });

    try {
      await this.importDataRepo.delete({ file_name: fileName });

      let stockRows = 0;
      let catalogRows = 0;
      let skippedRows = 0;
      let sheetCount = 0;
      const details: Record<string, number> = {};

      const stockColorGroups = new Map<string, Map<string, number>>();
      const stockGroupSamples = new Map<string, { brand: string; model: string; version: string }>();

      const reader = new ExcelJS.stream.xlsx.WorkbookReader(filePath, {});

      for await (const worksheetReader of reader) {
        sheetCount++;
        const sheetName = (worksheetReader as any).name || `Sheet${sheetCount}`;
        const isDyn = sheetName.trim().toUpperCase().includes('DYN');

        if (isDyn) {
          const { imported, skipped } = await this.processDynSheetStream(worksheetReader);
          catalogRows += imported;
          skippedRows += skipped;
          details[sheetName] = imported;
          console.log(`  [DYN] Importe: ${imported}, Ignore: ${skipped}`);
          continue;
        }

        // Non-DYN sheet — streaming STOCK processing
        let headers: string[] = [];
        let headerRead = false;

        const colorAliases = ['COL_EXT', 'COULEUR_EXT', 'COULEUR_EXTERIEURE', 'COLORIS_EXT', 'TEINTE', 'PEINTURE'];
        let brandIdx: number | null = null;
        let modelIdx: number | null = null;
        let versionIdx: number | null = null;
        let colorIdx: number | null = null;

        const rawBatch: DeepPartial<ImportData>[] = [];
        let sheetRows = 0;

        for await (const row of worksheetReader) {
          if (!headerRead) {
            headers = this.extractHeaderValues(row);
            headerRead = true;

            if (headers.length === 0) {
              console.log(`  Aucun en-tete trouve dans ${sheetName}.`);
              break;
            }

            brandIdx = this.findFirstHeaderIndex(headers, ['MARQUE', 'BRAND', 'MAKE']);
            modelIdx = this.findFirstHeaderIndex(headers, ['MODELE', 'MODEL']);
            versionIdx = this.findHeaderIndex(headers, 'VERSION');
            colorIdx = this.findFirstHeaderIndex(headers, colorAliases);
            continue;
          }

          // Data row
          const rowData: Record<string, unknown> = {};
          const valuesArr: any[] = Array.isArray(row.values) ? row.values : (row.values ? Object.values(row.values) : []);
          let hasData = false;
          for (let col = 0; col < headers.length; col++) {
            const val = valuesArr[col + 1];
            if (val !== null && val !== undefined && val !== '') {
              hasData = true;
            }
            rowData[headers[col]] = val;
          }
          if (!hasData) continue;
          sheetRows++;

          // Raw data batch
          const rawColData: Record<string, string | null> = {};
          for (const [k, v] of Object.entries(rowData)) {
            rawColData[k] = this.cellValue(v);
          }
          rawBatch.push({
            import_id: importLog.id,
            file_name: fileName,
            sheet_name: sheetName,
            row_number: row.number,
            col_data: rawColData,
          });
          if (rawBatch.length >= BATCH_SIZE) {
            await this.importDataRepo.save(rawBatch);
            rawBatch.length = 0;
          }

          // Process structured data (vehicle upsert from STOCK data)
          const dummyVins = new Set<string>();
          await this.processSingleRow(rowData, headers, stockConfig.sheets[0], dummyVins);

          // Color map
          if (brandIdx !== null && modelIdx !== null && versionIdx !== null && colorIdx !== null) {
            const brand = this.cellValue(rowData[headers[brandIdx]]);
            const model = this.cellValue(rowData[headers[modelIdx]]);
            const version = this.cellValue(rowData[headers[versionIdx]]);
            const color = this.cellValue(rowData[headers[colorIdx]]);
            if (brand && model && version && color) {
              const key = this.normalizeForCatalogKey(brand, model, version);
              let colors = stockColorGroups.get(key);
              if (!colors) {
                colors = new Map();
                stockColorGroups.set(key, colors);
                stockGroupSamples.set(key, { brand, model, version });
              }
              colors.set(color, (colors.get(color) ?? 0) + 1);
            }
          }
        }

        if (rawBatch.length > 0) {
          await this.importDataRepo.save(rawBatch);
        }

        stockRows += sheetRows;
        details[sheetName] = sheetRows;
      }

      if (stockColorGroups.size > 0) {
        await this.computeAndStoreCatalogColorsFromMap(stockColorGroups, stockGroupSamples);
      }

      const duration = Date.now() - start;
      const totalRows = stockRows + catalogRows;

      importLog.status = 'SUCCESS';
      importLog.rows_imported = totalRows;
      importLog.sheets_count = sheetCount;
      importLog.details = details;
      await this.importLogRepo.save(importLog);

      const summary = this.formatSummary(
        fileName,
        sheetCount,
        details,
        totalRows,
        duration,
      );
      console.log(summary);

      await this.sendImportNotifications(fileName, fileType, 'SUCCESS', totalRows);

      if (employeeId && departmentId) {
        await this.activityLog.log({
          employee_id: employeeId,
          department_id: departmentId,
          action: 'IMPORT_SUCCESS',
          details: { file_name: fileName, file_type: fileType, rows: totalRows },
        });
      }

      return {
        ...importLog,
        summary: `STOCK: ${stockRows} vehicules, DYN: ${catalogRows} entrees catalogue, ${skippedRows} ignorees`,
      };
    } catch (error) {
      importLog.status = 'FAILED';
      await this.importLogRepo.save(importLog);
      await this.sendImportNotifications(fileName, fileType, 'FAILED', 0);

      if (employeeId && departmentId) {
        await this.activityLog.log({
          employee_id: employeeId,
          department_id: departmentId,
          action: 'IMPORT_FAILED',
          details: { file_name: fileName, file_type: fileType, error: (error as Error).message },
        });
      }

      throw error;
    } finally {
      try {
        unlinkSync(filePath);
      } catch {}
    }
  }

  private async processDynSheetStream(worksheetReader: any): Promise<{ imported: number; skipped: number }> {
    let headers: string[] | null = null;
    let headerFound = false;
    let brandIdx: number | null = null;
    let modelIdx: number | null = null;
    let versionIdx: number | null = null;
    let qtyIdx: number | null = null;

    const qtyAliases = ['TOTAL', 'QUANTITE', 'QTE', 'QUANTITY'];

    const startsWithTotal = (s: string | null): boolean => {
      if (!s) return false;
      return s.toUpperCase().trim().startsWith('TOTAL');
    };

    let currentBrand = '';
    let currentModel = '';
    let imported = 0;
    let skipped = 0;

    const pending: { brand: string; model: string; version: string; quantity: number }[] = [];

    for await (const row of worksheetReader) {
      const candidateHeaders = this.extractHeaderValues(row);

      if (!headerFound) {
        const hasMarque = this.findHeaderIndex(candidateHeaders, 'MARQUE') !== null;
        const hasModele = this.findHeaderIndex(candidateHeaders, 'MODELE') !== null;
        const hasVersion = this.findHeaderIndex(candidateHeaders, 'VERSION') !== null;
        const hasQty = qtyAliases.some((a) => this.findHeaderIndex(candidateHeaders, a) !== null);

        if (hasMarque && hasModele && hasVersion && hasQty) {
          headers = candidateHeaders;
          headerFound = true;

          brandIdx = this.findHeaderIndex(headers, 'MARQUE');
          modelIdx = this.findHeaderIndex(headers, 'MODELE');
          versionIdx = this.findHeaderIndex(headers, 'VERSION');
          for (const alias of qtyAliases) {
            qtyIdx = this.findHeaderIndex(headers, alias);
            if (qtyIdx !== null) break;
          }
        }
        continue;
      }

      // Data row
      const valuesArr: any[] = Array.isArray(row.values) ? row.values : (row.values ? Object.values(row.values) : []);
      const getVal = (idx: number | null): string | null => {
        if (idx === null) return null;
        return this.cellValue(valuesArr[idx + 1]);
      };

      const brand = getVal(brandIdx);
      const model = getVal(modelIdx);
      const version = getVal(versionIdx);
      const qty = getVal(qtyIdx);

      if (brand) currentBrand = brand;
      if (model) currentModel = model;

      if (!version) {
        skipped++;
        continue;
      }

      if (startsWithTotal(version) || startsWithTotal(currentBrand) || startsWithTotal(currentModel)) {
        skipped++;
        continue;
      }

      if (!currentBrand || !currentModel) {
        skipped++;
        continue;
      }

      const quantity = parseInt(qty ?? '', 10);
      if (isNaN(quantity)) {
        skipped++;
        continue;
      }

      pending.push({ brand: currentBrand, model: currentModel, version, quantity });
      imported++;
    }

    if (pending.length > 0) {
      await this.catalogService.batchUpsert(pending);
    }

    return { imported, skipped };
  }

  private async sendImportNotifications(fileName: string, fileType: string, status: 'SUCCESS' | 'FAILED', rows: number) {
    try {
      const departments = await this.departmentRepo.find({
        where: [{ role: Role.LOGISTIQUE }, { role: Role.ADMIN }],
      });
      for (const dept of departments) {
        const employees = await this.employeeRepo.find({ where: { department_id: dept.id, is_active: true } });
        for (const emp of employees) {
          await this.notifications.create({
            employee_id: emp.id,
            department_id: dept.id,
            type: status === 'SUCCESS' ? 'IMPORT_FINISHED' : 'IMPORT_FAILED',
            category: 'import',
            priority: status === 'FAILED' ? 'high' : 'medium',
            title: status === 'SUCCESS' ? 'Import terminé' : "Échec d'import",
            message: status === 'SUCCESS'
              ? `Import ${fileType} réussi : ${rows} lignes traitées (${fileName})`
              : `L'import ${fileType} a échoué (${fileName})`,
            action_url: '/importer',
          });
        }
      }
    } catch (e) {
      console.error('Failed to send import notifications:', e);
    }
  }

  // ---------------------------------------------------------------
  // DELETION
  // ---------------------------------------------------------------

  private async deletePreviousData(fileName: string, fileType: string) {
    console.log(`Suppression des donnees precedentes pour ${fileName}...`);

    await this.importDataRepo.delete({ file_name: fileName });

    if (fileType === 'ACHAT') {
      const del = await this.movementRepo.delete({ source: 'ACHAT' });
      console.log(`  Mouvements ACHAT supprimes: ${del.affected ?? 0}`);
    } else if (fileType === 'MVT_FIAT') {
      const delSr = await this.movementRepo.delete({ source: 'STOCK_REPORT' });
      const delVe = await this.movementRepo.delete({ source: 'VEHICLE_EXIT' });
      console.log(`  Mouvements STOCK_REPORT supprimes: ${delSr.affected ?? 0}`);
      console.log(`  Mouvements VEHICLE_EXIT supprimes: ${delVe.affected ?? 0}`);
    }
  }

  // ---------------------------------------------------------------
  // SINGLE-ROW PROCESSING (streaming replacement)
  // ---------------------------------------------------------------

  private async processSingleRow(
    row: Record<string, unknown>,
    headers: string[],
    config: SheetConfig,
    allAffectedVins: Set<string>,
  ): Promise<DeepPartial<VehicleMovement>[]> {
    const vinIdx = this.findHeaderIndex(headers, config.vinHeader);
    if (vinIdx === null) return [];

    const VIN_KEY = headers[vinIdx];
    const vin = this.cellValue(row[VIN_KEY]);
    if (!vin) return [];

    const movements: DeepPartial<VehicleMovement>[] = [];

    // --- UPSERT VEHICLE ---
    if (config.vehicleFields && Object.keys(config.vehicleFields).length > 0) {
      const vehicleData: Record<string, unknown> = { vin };
      for (const [field, mapping] of Object.entries(config.vehicleFields)) {
        if (field === 'vin') continue;
        let raw: unknown = null;
        if (mapping.headers && mapping.headers.length > 0) {
          for (const h of mapping.headers) {
            raw = this.getRawValueByHeader(row, headers, h);
            if (raw !== null && raw !== undefined) break;
          }
        }
        if ((raw === null || raw === undefined) && mapping.header) {
          raw = this.getRawValueByHeader(row, headers, mapping.header);
        }
        if (field === 'date_affectation' || field === 'entree_stock') {
          vehicleData[field] = this.parseDateValue(raw);
        } else {
          vehicleData[field] = this.cellValue(raw);
        }
      }

      const existing = await this.vehicleRepo.findOneBy({ vin });
      if (existing) {
        await this.vehicleRepo.update({ vin }, vehicleData as any);
      } else {
        await this.vehicleRepo.save(vehicleData as DeepPartial<Vehicle>);
      }
    }

    // --- ACHAT MOVEMENTS (dynamic pair scanning) ---
    if (config.movementStartAfter) {
      const startAfterIdx = this.findHeaderIndex(headers, config.movementStartAfter);
      if (startAfterIdx !== null) {
        const firstMovementIdx = startAfterIdx + 1;
        if (firstMovementIdx < headers.length) {
          for (let i = firstMovementIdx; i < headers.length; i += 2) {
            const emplacement = this.cellValue(row[headers[i]]);
            if (!emplacement) break;

            const movement: DeepPartial<VehicleMovement> = {
              vin,
              emplacement: emplacement.trim(),
              source: 'ACHAT',
            };

            if (i + 1 < headers.length) {
              const nextVal = row[headers[i + 1]];
              if (nextVal !== null && nextVal !== undefined && nextVal !== '') {
                if (this.isDatePattern(nextVal)) {
                  const parsed = this.parseDateValue(nextVal);
                  movement.movement_date = parsed ? new Date(parsed) : null;
                } else {
                  movement.cause = this.cellValue(nextVal);
                }
              }
            }

            movements.push(movement);
          }
        }
      }
    }

    // --- MVT FIAT MOVEMENTS (explicit field mapping) ---
    if (config.movementFields) {
      const mf = config.movementFields;
      const empIdx = this.findHeaderIndex(headers, mf.emplacementField);
      if (empIdx !== null) {
        const dateIdx = mf.dateField ? this.findHeaderIndex(headers, mf.dateField) : null;

        const extraIdxs: number[] = [];
        if (mf.extraEmplacementFields) {
          for (const f of mf.extraEmplacementFields) {
            const idx = this.findHeaderIndex(headers, f);
            if (idx !== null) extraIdxs.push(idx);
          }
        }

        const parts = [this.cellValue(row[headers[empIdx]])];
        for (const idx of extraIdxs) {
          const val = this.cellValue(row[headers[idx]]);
          if (val) parts.push(val);
        }
        const emplacement = parts.filter(Boolean).join(' - ');
        if (emplacement) {
          const existing = await this.vehicleRepo.findOneBy({ vin });
          if (!existing) {
            await this.vehicleRepo.save({ vin } as DeepPartial<Vehicle>);
          }

          const movement: DeepPartial<VehicleMovement> = {
            vin,
            emplacement,
            source: mf.source,
          };

          if (dateIdx !== null) {
            const parsed = this.parseDateValue(row[headers[dateIdx]]);
            if (parsed) movement.movement_date = new Date(parsed);
          }

          movements.push(movement);
        }
      }
    }

    if (movements.length > 0) {
      allAffectedVins.add(vin);
    }
    if (!config.movementStartAfter && !config.movementFields) {
      allAffectedVins.add(vin);
    }

    return movements;
  }

  // ---------------------------------------------------------------
  // CURRENT STATE UPDATE
  // ---------------------------------------------------------------

  private async updateVehiclesCurrentState(vins: Set<string>) {
    console.log(`Mise a jour de l'etat courant pour ${vins.size} vehicules...`);
    let updated = 0;
    for (const vin of vins) {
      const latest = await this.movementRepo.findOne({
        where: { vin },
        order: { movement_date: 'DESC', id: 'DESC' },
      });
      if (latest) {
        await this.vehicleRepo.update(
          { vin },
          {
            current_emplacement: latest.emplacement,
            current_movement_date: latest.movement_date,
            current_cause: latest.cause,
            last_source: latest.source,
          },
        );
        updated++;
      }
    }
    if (updated > 0) {
      console.log(`    Etat courant mis a jour: ${updated} vehicules`);
    }
  }

  // ---------------------------------------------------------------
  // SUMMARY
  // ---------------------------------------------------------------

  private formatSummary(
    fileName: string,
    sheetCount: number,
    details: Record<string, number>,
    totalRows: number,
    durationMs: number,
  ): string {
    let s = `\n========================================\n`;
    s += `Workbook: ${fileName}\n`;
    s += `Worksheets processed: ${sheetCount}\n`;
    s += `Rows imported:\n`;
    for (const [sheet, count] of Object.entries(details)) {
      s += `  - ${sheet}: ${count}\n`;
    }
    s += `\nTotal rows imported: ${totalRows}\n`;
    s += `Duration: ${durationMs}ms\n`;
    s += `========================================\n`;
    return s;
  }

  // ---------------------------------------------------------------
  // HELPERS
  // ---------------------------------------------------------------

  private cellValue(val: unknown): string | null {
    if (val === null || val === undefined) return null;
    if (typeof val === 'string') return val.trim() || null;
    if (typeof val === 'number' || typeof val === 'boolean')
      return String(val);
    if (val instanceof Date) return val.toISOString().slice(0, 10);
    if (typeof val === 'object') {
      const obj = val as Record<string, unknown>;
      if (Array.isArray(obj.richText)) {
        const text = obj.richText
          .map((t: unknown) => {
            const rt = t as Record<string, unknown>;
            return typeof rt.text === 'string' ? rt.text : '';
          })
          .join('')
          .trim();
        return text || null;
      }
      if (typeof obj.result === 'string' || typeof obj.result === 'number') {
        return String(obj.result).trim() || null;
      }
    }
    const str = String(val).trim();
    return str || null;
  }

  private parseDateValue(value: unknown): string | null {
    if (!value) return null;
    if (value instanceof Date) return value.toISOString().slice(0, 10);
    if (typeof value === 'number') {
      const excelEpoch = new Date(Date.UTC(1899, 11, 30));
      const date = new Date(excelEpoch.getTime() + value * 86400000);
      return isNaN(date.getTime()) ? null : date.toISOString().slice(0, 10);
    }
    if (typeof value === 'string') {
      const date = new Date(value);
      return isNaN(date.getTime()) ? null : date.toISOString().slice(0, 10);
    }
    return null;
  }

  private isDatePattern(value: unknown): boolean {
    if (!value) return false;
    const str = this.cellValue(value);
    if (!str) return false;
    if (/^x+$/i.test(str)) return true;
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(str)) return true;
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return true;
    if (typeof value === 'number') return true;
    if (value instanceof Date) return true;
    return this.parseDateValue(value) !== null;
  }

  private extractHeaders(
    worksheet: ExcelJS.Worksheet,
    headerRow = 1,
  ): string[] {
    let lastCol = 0;
    const dims = worksheet.dimensions;
    if (dims && dims.right) {
      lastCol = dims.right;
    } else {
      lastCol = worksheet.columnCount;
    }
    if (lastCol < 1) return [];

    const headers: string[] = [];
    const headerRowObj = worksheet.getRow(headerRow);
    for (let col = 1; col <= lastCol; col++) {
      const raw = headerRowObj.getCell(col).value;
      const str = this.cellValue(raw);
      const header = str
        ? str
            .trim()
            .toUpperCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^A-Z0-9]+/g, '_')
            .replace(/^_|_$/g, '')
        : `COL${col}`;
      headers.push(header);
    }
    return headers;
  }

  private normalizeForMatch(str: string): string {
    return str
      .toUpperCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[\s_.-]/g, '');
  }

  private findHeaderIndex(
    headers: string[],
    expected: string,
  ): number | null {
    const exact = headers.indexOf(expected);
    if (exact >= 0) return exact;

    const normExpected = this.normalizeForMatch(expected);

    if (normExpected.length < 5) return null;

    for (let i = 0; i < headers.length; i++) {
      const normHeader = this.normalizeForMatch(headers[i]);
      if (
        normHeader.includes(normExpected) ||
        normExpected.includes(normHeader)
      ) {
        return i;
      }
    }

    return null;
  }

  private getValueByHeader(
    row: Record<string, unknown>,
    headers: string[],
    expectedHeader: string,
  ): string | null {
    const idx = this.findHeaderIndex(headers, expectedHeader);
    if (idx === null) return null;
    return this.cellValue(row[headers[idx]]);
  }

  private getRawValueByHeader(
    row: Record<string, unknown>,
    headers: string[],
    expectedHeader: string,
  ): unknown {
    const idx = this.findHeaderIndex(headers, expectedHeader);
    if (idx === null) return null;
    return row[headers[idx]];
  }

  // ---- Catalog color computation from STOCK data ----

  private normalizeForCatalogKey(brand: string, model: string, version: string): string {
    const norm = (s: string) =>
      s
        .toUpperCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[\s_.-]+/g, '')
        .trim();
    return `${norm(brand)}|${norm(model)}|${norm(version)}`;
  }

  private findFirstHeaderIndex(headers: string[], aliases: string[]): number | null {
    for (const alias of aliases) {
      const idx = this.findHeaderIndex(headers, alias);
      if (idx !== null) return idx;
    }
    return null;
  }

  private async computeAndStoreCatalogColorsFromMap(
    colorGroups: Map<string, Map<string, number>>,
    groupSample: Map<string, { brand: string; model: string; version: string }>,
  ): Promise<void> {
    console.log('\n====== Computations des couleurs catalogue ======');

    if (colorGroups.size === 0) {
      console.log('  Aucune donnee STOCK pour les couleurs.');
      return;
    }

    console.log(`  ${colorGroups.size} combinaisons (marque|modele|version) trouvees dans le STOCK.`);

    // 2. Load all catalog entries and build an index by normalized key
    const catalogs = await this.catalogService.getAllCatalogs();
    const catalogIndex = new Map<string, VehicleCatalog>();
    for (const cat of catalogs) {
      const key = this.normalizeForCatalogKey(cat.brand, cat.model, cat.version);
      catalogIndex.set(key, cat);
    }

    // 3. Match STOCK groups to catalog entries and store colors
    let matched = 0;
    let unmatched = 0;
    for (const [key, colors] of colorGroups) {
      const catalog = catalogIndex.get(key);
      if (!catalog) {
        const sample = groupSample.get(key)!;
        console.log(`  [SKIP] Aucun catalogue pour ${sample.brand} ${sample.model} ${sample.version}`);
        unmatched++;
        continue;
      }

      const entries: { color_name: string; quantity: number }[] = [];
      for (const [colorName, qty] of colors) {
        entries.push({ color_name: colorName, quantity: qty });
      }
      await this.catalogService.replaceColors(catalog.id, entries);
      matched++;
    }

    console.log(`  Couleurs stockees: ${matched} catalogues mis a jour, ${unmatched} ignores.`);

    // 4. Validate color totals against catalog quantities
    if (matched > 0) {
      const validationResults = await this.catalogService.validateAllColors();
      for (const vr of validationResults) {
        if (!vr.ok) {
          console.log(`  [INCONSISTENT] Catalogue #${vr.catalogId} (${vr.brand} ${vr.model} ${vr.version}): somme couleurs=${vr.colorSum} vs quantite catalogue=${vr.dynQuantity}`);
        }
      }
    }

    console.log('====== Fin calcul couleurs ======\n');
  }

  // ---------------------------------------------------------------
  // PUBLIC API — HISTORY & DATA
  // ---------------------------------------------------------------

  async getHistory(page = 1, limit = 10) {
    const [logs, total] = await this.importLogRepo.findAndCount({
      order: { uploaded_at: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return {
      items: logs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getImportData(
    importId: number,
    page = 1,
    limit = 100,
    sheet?: string,
  ) {
    const where: Record<string, unknown> = { import_id: importId };
    if (sheet) where.sheet_name = sheet;

    const [items, total] = await this.importDataRepo.findAndCount({
      where,
      order: { sheet_name: 'ASC', row_number: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    const parsed = items.map((row) => {
      const colData = row.col_data ?? {};
      const vin =
        this.findVinInRecord(colData) || '';
      return {
        id: row.id,
        sheet_name: row.sheet_name,
        row_number: row.row_number,
        vin,
        col_data: colData,
      };
    });

    const sheets = await this.importDataRepo
      .createQueryBuilder('d')
      .select('d.sheet_name')
      .addSelect('COUNT(*)', 'count')
      .where('d.import_id = :id', { id: importId })
      .groupBy('d.sheet_name')
      .orderBy('d.sheet_name', 'ASC')
      .getRawMany<{ sheet_name: string; count: string }>();

    return {
      items: parsed,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      sheets: sheets.map((s) => ({
        name: s.sheet_name,
        rows: parseInt(s.count, 10),
      })),
    };
  }

  private findVinInRecord(record: Record<string, unknown>): string | null {
    for (const key of Object.keys(record)) {
      if (key.includes('VIN') || key.includes('CHASSIS') || key.includes('N_VIN')) {
        const val = record[key];
        if (val && typeof val === 'string' && val.trim()) {
          return val.trim();
        }
      }
    }
    return null;
  }
}
