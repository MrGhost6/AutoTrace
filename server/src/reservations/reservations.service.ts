import { Injectable, NotFoundException, ForbiddenException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource, EntityManager, In } from 'typeorm';
import { Reservation, ReservationStatus, PdfValidationStatus } from './reservation.entity';
import { ReservationDocument } from './reservation-document.entity';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { RejectReservationDto } from './dto/reject-reservation.dto';
import { RejectPdfDto } from './dto/reject-pdf.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { ReservationResponseDto } from './dto/reservation-response.dto';
import { DocumentResponseDto } from './dto/document-response.dto';
import { Vehicle } from '../vehicles/entities/vehicle.entity';
import { Employee } from '../employees/employee.entity';
import { Department, Role } from '../departments/department.entity';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { NotificationsService } from '../notifications/notifications.service';
import { MegaStorageService } from '../storage/mega-storage.service';
import * as path from 'path';
import * as fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

const RESERVATION_EXPIRATION_DAYS = parseInt(process.env.RESERVATION_EXPIRATION_DAYS ?? '7', 10);

export interface ReservationFilter {
  page: number;
  limit: number;
  status?: ReservationStatus;
  search?: string;
  employee_id?: number;
  brand?: string;
  model?: string;
  date_from?: string;
  date_to?: string;
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}

@Injectable()
export class ReservationsService {
  private readonly uploadBaseDir: string;
  private readonly docUploadDir: string;

  constructor(
    @InjectRepository(Reservation)
    private readonly repo: Repository<Reservation>,
    @InjectRepository(ReservationDocument)
    private readonly docRepo: Repository<ReservationDocument>,
    @InjectRepository(Vehicle)
    private readonly vehicleRepo: Repository<Vehicle>,
    @InjectRepository(Employee)
    private readonly employeeRepo: Repository<Employee>,
    @InjectRepository(Department)
    private readonly departmentRepo: Repository<Department>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly activityLog: ActivityLogsService,
    private readonly notifications: NotificationsService,
    private readonly megaStorage: MegaStorageService,
  ) {
    const baseDir = process.env.RESERVATION_UPLOAD_DIR || path.join(process.cwd(), 'uploads', 'reservations');
    this.uploadBaseDir = baseDir;
    this.docUploadDir = path.join(baseDir, 'documents');
  }

  private async runTransaction<T>(fn: (manager: EntityManager) => Promise<T>): Promise<T> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const result = await fn(queryRunner.manager);
      await queryRunner.commitTransaction();
      return result;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async create(dto: CreateReservationDto, employeeId: number): Promise<ReservationResponseDto> {
    const vehicle = await this.vehicleRepo.findOne({ where: { id: dto.vehicleId } });
    if (!vehicle) {
      throw new NotFoundException('Véhicule non trouvé');
    }

    const employee = await this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: { department: true },
    });
    if (!employee) {
      throw new NotFoundException('Employé non trouvé');
    }

    if (employee.department.role !== Role.CHEF_COMMERCIAL) {
      throw new ForbiddenException('Seuls les Chefs Commercial peuvent créer des réservations');
    }

    const activeReservation = await this.repo.findOne({
      where: [
        { vehicle_id: dto.vehicleId, status: ReservationStatus.PENDING },
        { vehicle_id: dto.vehicleId, status: ReservationStatus.APPROVED },
      ],
    });
    if (activeReservation) {
      throw new ConflictException('Ce véhicule possède déjà une réservation active');
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + RESERVATION_EXPIRATION_DAYS);

    const saved = await this.runTransaction(async (manager) => {
      const repo = manager.getRepository(Reservation);
      const reservation = repo.create({
        vehicle_id: dto.vehicleId,
        employee_id: employeeId,
        status: ReservationStatus.PENDING,
        expires_at: expiresAt,
        motif: dto.motif,
        remarks: dto.remarks ?? null,
        desired_delivery_date: dto.desired_delivery_date ? new Date(dto.desired_delivery_date) : null,
      });
      return repo.save(reservation);
    });

    await this.activityLog.log({
      employee_id: employeeId,
      department_id: employee.department_id,
      action: 'RESERVATION_CREATED',
      details: {
        reservation_id: saved.id,
        vehicle_vin: vehicle.vin,
        employee_code: employee.code,
        created_at: saved.created_at.toISOString(),
      },
    });

    const loaded = await this.repo.findOne({
      where: { id: saved.id },
      relations: { vehicle: true, employee: true },
    });

    await this.notifications.create({
      reservation_id: saved.id,
      employee_id: employeeId,
      department_id: employee.department_id,
      type: 'RESERVATION_CREATED',
      category: 'reservation',
      priority: 'medium',
      title: 'Réservation créée',
      message: `Réservation #${saved.id} créée pour le véhicule ${vehicle.vin}`,
      sender: { employee_id: employeeId, code: employee.code, full_name: employee.full_name },
      action_url: `/reservations`,
    });

    await this.notifyLogistique(
      'Nouvelle réservation',
      `Réservation #${saved.id} créée par ${employee.full_name} pour ${vehicle.vin}`,
      'RESERVATION_CREATED',
      saved.id,
      `/reservations/${saved.id}`,
      { employee_id: employeeId, code: employee.code, full_name: employee.full_name },
    );

    return this.mapResponse(loaded!);
  }

  async findByVehicle(vehicleId: number): Promise<ReservationResponseDto | null> {
    const reservation = await this.repo.findOne({
      where: [
        { vehicle_id: vehicleId, status: ReservationStatus.PENDING },
        { vehicle_id: vehicleId, status: ReservationStatus.APPROVED },
      ],
      relations: { vehicle: true, employee: true },
      order: { created_at: 'DESC' },
    });
    return reservation ? this.mapResponse(reservation) : null;
  }

  async findAllPaginated(filters: ReservationFilter) {
    const { page, limit, status, search, employee_id, brand, model, date_from, date_to, sort_by, sort_order } = filters;

    const qb = this.repo.createQueryBuilder('r')
      .leftJoinAndSelect('r.vehicle', 'vehicle')
      .leftJoinAndSelect('r.employee', 'employee')
      .leftJoinAndSelect('employee.department', 'empDepartment')
      .leftJoinAndSelect('r.approvedBy', 'approvedBy')
      .leftJoinAndSelect('r.pdfUploadedBy', 'pdfUploadedBy')
      .leftJoinAndSelect('r.pdfValidatedBy', 'pdfValidatedBy')
      .leftJoinAndSelect('r.documents', 'resDocuments')
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('r.created_at', 'DESC');

    if (sort_by) {
      const columnMap: Record<string, string> = {
        created_at: 'r.created_at',
        expires_at: 'r.expires_at',
        status: 'r.status',
        marque: 'vehicle.marque',
        modele: 'vehicle.modele',
      };
      const mappedCol = columnMap[sort_by] || 'r.created_at';
      qb.orderBy(mappedCol, sort_order === 'ASC' ? 'ASC' : 'DESC');
    }

    if (status) qb.andWhere('r.status = :status', { status });
    if (employee_id) qb.andWhere('r.employee_id = :employee_id', { employee_id });

    if (search) {
      qb.andWhere(
        '(employee.full_name LIKE :search OR vehicle.marque LIKE :search OR vehicle.modele LIKE :search OR vehicle.version LIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (brand) qb.andWhere('vehicle.marque = :brand', { brand });
    if (model) qb.andWhere('vehicle.modele = :model', { model });

    if (date_from) qb.andWhere('r.created_at >= :date_from', { date_from: new Date(date_from) });
    if (date_to) qb.andWhere('r.created_at <= :date_to', { date_to: new Date(date_to) });

    const [items, total] = await qb.getManyAndCount();

    return {
      items: items.map((r) => this.mapResponse(r)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findAll(): Promise<ReservationResponseDto[]> {
    const items = await this.repo.find({
      relations: { vehicle: true, employee: true, approvedBy: true, pdfUploadedBy: true, pdfValidatedBy: true },
      order: { created_at: 'DESC' },
    });
    return items.map((r) => this.mapResponse(r));
  }

  async findOne(id: number): Promise<ReservationResponseDto> {
    const reservation = await this.repo.findOne({
      where: { id },
      relations: {
        vehicle: true, employee: true, approvedBy: true,
        pdfUploadedBy: true, pdfValidatedBy: true,
        documents: true,
      },
    });
    if (!reservation) {
      throw new NotFoundException('Réservation non trouvée');
    }
    return this.mapResponse(reservation);
  }

  async update(id: number, data: UpdateReservationDto, employeeId: number, departmentId: number): Promise<ReservationResponseDto> {
    const reservation = await this.repo.findOne({ where: { id } });
    if (!reservation) {
      throw new NotFoundException('Réservation non trouvée');
    }
    Object.assign(reservation, data);
    const saved = await this.runTransaction(async (manager) =>
      manager.getRepository(Reservation).save(reservation),
    );
    const loaded = await this.repo.findOne({
      where: { id: saved.id },
      relations: { vehicle: true, employee: true, approvedBy: true, pdfUploadedBy: true, pdfValidatedBy: true },
    });

    await this.activityLog.log({
      employee_id: employeeId,
      department_id: departmentId,
      action: 'RESERVATION_UPDATED',
      details: { reservation_id: id, updated_fields: Object.keys(data) },
    });

    await this.notifyEmployees(
      [reservation.employee_id],
      'Réservation modifiée',
      `La réservation #${id} a été modifiée.`,
      'RESERVATION_UPDATED',
      id,
      `/reservations/${id}`,
    );

    return this.mapResponse(loaded!);
  }

  async remove(id: number, employeeId: number, departmentId: number): Promise<void> {
    const reservation = await this.repo.findOne({ where: { id } });
    if (!reservation) {
      throw new NotFoundException('Réservation non trouvée');
    }

    await this.activityLog.log({
      employee_id: employeeId,
      department_id: departmentId,
      action: 'RESERVATION_DELETED',
      details: { reservation_id: id, vehicle_id: reservation.vehicle_id },
    });

    await this.runTransaction(async (manager) =>
      manager.getRepository(Reservation).remove(reservation),
    );
  }

  async approve(id: number, approvedByEmployeeId: number): Promise<ReservationResponseDto> {
    const reservation = await this.repo.findOne({
      where: { id },
      relations: { vehicle: true, employee: { department: true } },
    });
    if (!reservation) {
      throw new NotFoundException('Réservation non trouvée');
    }
    if (reservation.status !== ReservationStatus.PENDING) {
      throw new ConflictException('Seules les réservations en attente peuvent être approuvées');
    }

    const approver = await this.employeeRepo.findOne({
      where: { id: approvedByEmployeeId },
      relations: { department: true },
    });
    if (!approver) {
      throw new NotFoundException('Employé non trouvé');
    }

    reservation.status = ReservationStatus.APPROVED;
    reservation.approved_by = approvedByEmployeeId;
    reservation.approved_at = new Date();
    const saved = await this.runTransaction(async (manager) =>
      manager.getRepository(Reservation).save(reservation),
    );

    await this.notifyEmployees(
      [reservation.employee_id],
      'Réservation approuvée',
      `Votre réservation #${saved.id} pour le véhicule ${reservation.vehicle?.vin || '—'} a été approuvée`,
      'RESERVATION_APPROVED',
      saved.id,
      `/chef-commercial`,
      { employee_id: approvedByEmployeeId, code: approver.code, full_name: approver.full_name },
    );

    await this.activityLog.log({
      employee_id: approvedByEmployeeId,
      department_id: approver.department_id,
      action: 'RESERVATION_APPROUVEE',
      details: {
        reservation_id: saved.id,
        vehicle_vin: reservation.vehicle?.vin || null,
        employee_code: reservation.employee?.code || null,
        previous_status: ReservationStatus.PENDING,
        new_status: ReservationStatus.APPROVED,
        timestamp: new Date().toISOString(),
      },
    });

    const loaded = await this.repo.findOne({
      where: { id: saved.id },
      relations: { vehicle: true, employee: true, approvedBy: true, pdfUploadedBy: true, pdfValidatedBy: true },
    });
    return this.mapResponse(loaded!);
  }

  async reject(id: number, rejectedByEmployeeId: number, dto: RejectReservationDto): Promise<ReservationResponseDto> {
    const reservation = await this.repo.findOne({
      where: { id },
      relations: { vehicle: true, employee: { department: true } },
    });
    if (!reservation) {
      throw new NotFoundException('Réservation non trouvée');
    }
    if (reservation.status !== ReservationStatus.PENDING) {
      throw new ConflictException('Seules les réservations en attente peuvent être refusées');
    }

    const rejector = await this.employeeRepo.findOne({
      where: { id: rejectedByEmployeeId },
      relations: { department: true },
    });
    if (!rejector) {
      throw new NotFoundException('Employé non trouvé');
    }

    reservation.status = ReservationStatus.REJECTED;
    reservation.remarks = dto.reason;
    const saved = await this.runTransaction(async (manager) =>
      manager.getRepository(Reservation).save(reservation),
    );

    await this.notifyEmployees(
      [reservation.employee_id],
      'Réservation refusée',
      `Votre réservation #${saved.id} pour le véhicule ${reservation.vehicle?.vin || '—'} a été refusée. Raison : ${dto.reason}`,
      'RESERVATION_REJECTED',
      saved.id,
      `/chef-commercial`,
      { employee_id: rejectedByEmployeeId, code: rejector.code, full_name: rejector.full_name },
    );

    await this.activityLog.log({
      employee_id: rejectedByEmployeeId,
      department_id: rejector.department_id,
      action: 'RESERVATION_REFUSEE',
      details: {
        reservation_id: saved.id,
        vehicle_vin: reservation.vehicle?.vin || null,
        employee_code: reservation.employee?.code || null,
        reason: dto.reason,
        previous_status: ReservationStatus.PENDING,
        new_status: ReservationStatus.REJECTED,
        timestamp: new Date().toISOString(),
      },
    });

    const loaded = await this.repo.findOne({
      where: { id: saved.id },
      relations: { vehicle: true, employee: true, approvedBy: true, pdfUploadedBy: true, pdfValidatedBy: true },
    });
    return this.mapResponse(loaded!);
  }

  async extend(id: number, extendedByEmployeeId: number): Promise<ReservationResponseDto> {
    const reservation = await this.repo.findOne({
      where: { id },
      relations: { vehicle: true, employee: { department: true } },
    });
    if (!reservation) {
      throw new NotFoundException('Réservation non trouvée');
    }
    if (reservation.status !== ReservationStatus.PENDING) {
      throw new ConflictException('Seules les réservations en attente peuvent être prolongées');
    }

    const extender = await this.employeeRepo.findOne({
      where: { id: extendedByEmployeeId },
      relations: { department: true },
    });
    if (!extender) {
      throw new NotFoundException('Employé non trouvé');
    }

    const oldExpiration = reservation.expires_at;
    const now = new Date();
    const baseDate = oldExpiration && oldExpiration > now ? oldExpiration : now;
    const newExpiration = new Date(baseDate);
    newExpiration.setDate(newExpiration.getDate() + 7);
    reservation.expires_at = newExpiration;
    const saved = await this.runTransaction(async (manager) =>
      manager.getRepository(Reservation).save(reservation),
    );

    await this.notifyEmployees(
      [reservation.employee_id],
      'Réservation prolongée',
      `Votre réservation #${saved.id} pour le véhicule ${reservation.vehicle?.vin || '—'} a été prolongée jusqu'au ${newExpiration.toLocaleDateString('fr-FR')}`,
      'RESERVATION_EXTENDED',
      saved.id,
      `/chef-commercial`,
      { employee_id: extendedByEmployeeId, code: extender.code, full_name: extender.full_name },
    );

    await this.activityLog.log({
      employee_id: extendedByEmployeeId,
      department_id: extender.department_id,
      action: 'RESERVATION_PROLONGEE',
      details: {
        reservation_id: saved.id,
        vehicle_vin: reservation.vehicle?.vin || null,
        employee_code: reservation.employee?.code || null,
        old_expiration: oldExpiration?.toISOString() || null,
        new_expiration: newExpiration.toISOString(),
        timestamp: new Date().toISOString(),
      },
    });

    const loaded = await this.repo.findOne({
      where: { id: saved.id },
      relations: { vehicle: true, employee: true, approvedBy: true, pdfUploadedBy: true, pdfValidatedBy: true },
    });
    return this.mapResponse(loaded!);
  }

  async getStats() {
    const total = await this.repo.count();
    const pending = await this.repo.count({ where: { status: ReservationStatus.PENDING } });
    const approved = await this.repo.count({ where: { status: ReservationStatus.APPROVED } });
    const rejected = await this.repo.count({ where: { status: ReservationStatus.REJECTED } });
    const expired = await this.repo.count({ where: { status: ReservationStatus.EXPIRED } });
    const completed = await this.repo.count({ where: { status: ReservationStatus.COMPLETED } });

    return {
      total,
      pending,
      approved,
      rejected,
      expired,
      completed,
    };
  }

  async uploadPdf(
    id: number,
    employeeId: number,
    file: Express.Multer.File,
  ): Promise<ReservationResponseDto> {
    const reservation = await this.repo.findOne({
      where: { id },
      relations: { vehicle: true, employee: { department: true } },
    });
    if (!reservation) {
      throw new NotFoundException('Réservation non trouvée');
    }

    if (reservation.status !== ReservationStatus.APPROVED && reservation.status !== ReservationStatus.PENDING) {
      throw new ConflictException('Le PDF ne peut être téléversé que pour une réservation en attente ou approuvée');
    }

    if (reservation.pdf_validation_status === PdfValidationStatus.PENDING) {
      throw new ConflictException('Un document est déjà en attente de validation');
    }

    if (reservation.employee_id !== employeeId) {
      throw new ForbiddenException('Seul le Chef Commercial ayant créé la réservation peut téléverser le PDF');
    }

    const employee = await this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: { department: true },
    });
    if (!employee || employee.department.role !== Role.CHEF_COMMERCIAL) {
      throw new ForbiddenException('Seuls les Chefs Commercial peuvent téléverser le PDF');
    }

    if (!file || !file.originalname.toLowerCase().endsWith('.pdf')) {
      throw new BadRequestException('Le fichier doit être un PDF');
    }

    const maxSize = parseInt(process.env.RESERVATION_PDF_MAX_SIZE_MB ?? '10', 10) * 1024 * 1024;
    if (file.size > maxSize) {
      throw new BadRequestException(`Le fichier dépasse la taille maximale de ${maxSize / 1024 / 1024} Mo`);
    }

    const reservationDir = path.join(this.uploadBaseDir, String(id));
    if (!fs.existsSync(reservationDir)) {
      fs.mkdirSync(reservationDir, { recursive: true });
    }

    const uniqueName = `${uuidv4()}.pdf`;
    const storagePath = path.join(reservationDir, uniqueName);
    fs.writeFileSync(storagePath, file.buffer);

    reservation.pdf_file_name = file.originalname;
    reservation.pdf_storage_path = storagePath;
    reservation.pdf_uploaded_at = new Date();
    reservation.pdf_uploaded_by = employeeId;
    reservation.pdf_validation_status = PdfValidationStatus.PENDING;
    reservation.pdf_rejection_reason = null;
    const saved = await this.runTransaction(async (manager) =>
      manager.getRepository(Reservation).save(reservation),
    );

    await this.notifyLogistique(
      'Document PDF téléversé',
      `Un document d'affectation a été téléversé pour la réservation #${saved.id} (${reservation.vehicle?.vin || '—'}) par ${employee.full_name}`,
      'PDF_UPLOADED',
      saved.id,
      `/reservations/${saved.id}`,
      { employee_id: employeeId, code: employee.code, full_name: employee.full_name },
    );

    await this.activityLog.log({
      employee_id: employeeId,
      department_id: employee.department_id,
      action: 'PDF_AFFECTATION_UPLOADED',
      details: {
        reservation_id: saved.id,
        vehicle_vin: reservation.vehicle?.vin || null,
        employee_code: employee.code,
        filename: file.originalname,
        file_size: file.size,
        previous_pdf_status: PdfValidationStatus.NONE,
        new_pdf_status: PdfValidationStatus.PENDING,
        timestamp: new Date().toISOString(),
      },
    });

    const loaded = await this.repo.findOne({
      where: { id: saved.id },
      relations: {
        vehicle: true, employee: true, approvedBy: true,
        pdfUploadedBy: true, pdfValidatedBy: true,
      },
    });
    return this.mapResponse(loaded!);
  }

  async validatePdf(id: number, validatedByEmployeeId: number): Promise<ReservationResponseDto> {
    const reservation = await this.repo.findOne({
      where: { id },
      relations: { vehicle: true, employee: { department: true }, pdfUploadedBy: true },
    });
    if (!reservation) {
      throw new NotFoundException('Réservation non trouvée');
    }

    if (reservation.status !== ReservationStatus.APPROVED) {
      throw new ConflictException('La réservation doit être approuvée avant de valider le document');
    }

    if (reservation.pdf_validation_status !== PdfValidationStatus.PENDING) {
      throw new ConflictException('Aucun document en attente de validation');
    }

    const validator = await this.employeeRepo.findOne({
      where: { id: validatedByEmployeeId },
      relations: { department: true },
    });
    if (!validator) {
      throw new NotFoundException('Employé non trouvé');
    }

    const oldStatus = reservation.pdf_validation_status;
    reservation.pdf_validation_status = PdfValidationStatus.APPROVED;
    reservation.pdf_validated_at = new Date();
    reservation.pdf_validated_by = validatedByEmployeeId;
    reservation.status = ReservationStatus.COMPLETED;
    const saved = await this.runTransaction(async (manager) =>
      manager.getRepository(Reservation).save(reservation),
    );

    if (reservation.pdf_uploaded_by) {
      await this.notifyEmployees(
        [reservation.pdf_uploaded_by],
        'Document validé',
        `Votre document d'affectation pour la réservation #${saved.id} (${reservation.vehicle?.vin || '—'}) a été validé par ${validator.full_name}. Réservation terminée.`,
        'PDF_APPROVED',
        saved.id,
        `/chef-commercial`,
        { employee_id: validatedByEmployeeId, code: validator.code, full_name: validator.full_name },
      );
    }

    await this.activityLog.log({
      employee_id: validatedByEmployeeId,
      department_id: validator.department_id,
      action: 'PDF_AFFECTATION_VALIDE',
      details: {
        reservation_id: saved.id,
        vehicle_vin: reservation.vehicle?.vin || null,
        employee_code: reservation.employee?.code || null,
        filename: reservation.pdf_file_name,
        previous_pdf_status: oldStatus,
        new_pdf_status: PdfValidationStatus.APPROVED,
        timestamp: new Date().toISOString(),
      },
    });

    const loaded = await this.repo.findOne({
      where: { id: saved.id },
      relations: {
        vehicle: true, employee: true, approvedBy: true,
        pdfUploadedBy: true, pdfValidatedBy: true,
      },
    });
    return this.mapResponse(loaded!);
  }

  async rejectPdf(id: number, rejectedByEmployeeId: number, dto: RejectPdfDto): Promise<ReservationResponseDto> {
    const reservation = await this.repo.findOne({
      where: { id },
      relations: { vehicle: true, employee: { department: true }, pdfUploadedBy: true },
    });
    if (!reservation) {
      throw new NotFoundException('Réservation non trouvée');
    }

    if (reservation.pdf_validation_status !== PdfValidationStatus.PENDING) {
      throw new ConflictException('Aucun document en attente de validation');
    }

    const rejector = await this.employeeRepo.findOne({
      where: { id: rejectedByEmployeeId },
      relations: { department: true },
    });
    if (!rejector) {
      throw new NotFoundException('Employé non trouvé');
    }

    const oldStatus = reservation.pdf_validation_status;
    reservation.pdf_validation_status = PdfValidationStatus.REJECTED;
    reservation.pdf_rejection_reason = dto.reason;
    reservation.pdf_validated_at = new Date();
    reservation.pdf_validated_by = rejectedByEmployeeId;
    const saved = await this.runTransaction(async (manager) =>
      manager.getRepository(Reservation).save(reservation),
    );

    if (reservation.pdf_uploaded_by) {
      await this.notifyEmployees(
        [reservation.pdf_uploaded_by],
        'Document refusé',
        `Votre document d'affectation pour la réservation #${saved.id} (${reservation.vehicle?.vin || '—'}) a été refusé. Raison : ${dto.reason}`,
        'PDF_REJECTED',
        saved.id,
        `/chef-commercial`,
        { employee_id: rejectedByEmployeeId, code: rejector.code, full_name: rejector.full_name },
      );
    }

    await this.activityLog.log({
      employee_id: rejectedByEmployeeId,
      department_id: rejector.department_id,
      action: 'PDF_AFFECTATION_REFUSE',
      details: {
        reservation_id: saved.id,
        vehicle_vin: reservation.vehicle?.vin || null,
        employee_code: reservation.employee?.code || null,
        filename: reservation.pdf_file_name,
        reason: dto.reason,
        previous_pdf_status: oldStatus,
        new_pdf_status: PdfValidationStatus.REJECTED,
        timestamp: new Date().toISOString(),
      },
    });

    const loaded = await this.repo.findOne({
      where: { id: saved.id },
      relations: {
        vehicle: true, employee: true, approvedBy: true,
        pdfUploadedBy: true, pdfValidatedBy: true,
      },
    });
    return this.mapResponse(loaded!);
  }

  async getPdfStream(id: number, employeeId: number): Promise<{ stream: fs.ReadStream; fileName: string; mimeType: string }> {
    const reservation = await this.repo.findOne({
      where: { id },
      relations: { employee: { department: true } },
    });
    if (!reservation) {
      throw new NotFoundException('Réservation non trouvée');
    }

    if (!reservation.pdf_storage_path) {
      throw new NotFoundException('Aucun document trouvé');
    }

    const employee = await this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: { department: true },
    });
    if (!employee) {
      throw new NotFoundException('Employé non trouvé');
    }

    const role = employee.department.role;
    const isOwner = reservation.employee_id === employeeId;
    const isLogistique = role === Role.LOGISTIQUE;
    const isAdmin = role === Role.ADMIN;

    if (!isLogistique && !isAdmin && !isOwner) {
      throw new ForbiddenException('Vous n\'êtes pas autorisé à télécharger ce document');
    }

    if (!fs.existsSync(reservation.pdf_storage_path)) {
      throw new NotFoundException('Fichier non trouvé sur le serveur');
    }

    const stream = fs.createReadStream(reservation.pdf_storage_path);
    return {
      stream,
      fileName: reservation.pdf_file_name || 'affectation.pdf',
      mimeType: 'application/pdf',
    };
  }

  async uploadDocument(
    reservationId: number,
    employeeId: number,
    file: Express.Multer.File,
    document_type?: string,
    commentaire?: string,
  ): Promise<DocumentResponseDto> {
    const reservation = await this.repo.findOne({ where: { id: reservationId }, relations: { employee: { department: true } } });
    if (!reservation) {
      throw new NotFoundException('Réservation non trouvée');
    }

    const employee = await this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: { department: true },
    });
    if (!employee) {
      throw new NotFoundException('Employé non trouvé');
    }

    const role = employee.department.role;
    const isOwner = reservation.employee_id === employeeId;
    if (!isOwner && role !== Role.LOGISTIQUE && role !== Role.ADMIN) {
      throw new ForbiddenException('Vous n\'êtes pas autorisé à déposer un document pour cette réservation');
    }

    if (!file) {
      throw new BadRequestException('Aucun fichier sélectionné');
    }

    const allowedMime = ['application/pdf', 'image/png', 'image/jpeg'];
    const allowedExt = ['.pdf', '.png', '.jpg', '.jpeg'];
    const ext = path.extname(file.originalname).toLowerCase();

    if (!allowedMime.includes(file.mimetype) || !allowedExt.includes(ext)) {
      throw new BadRequestException('Format non autorisé. Types acceptés : PDF, PNG, JPG');
    }

    const docMaxSize = parseInt(process.env.RESERVATION_DOC_MAX_SIZE_MB ?? '10', 10) * 1024 * 1024;
    if (file.size > docMaxSize) {
      throw new BadRequestException(`Le fichier dépasse la taille maximale de ${docMaxSize / 1024 / 1024} Mo`);
    }

    const uniqueName = `${uuidv4()}${ext}`;
    const nodeHash = await this.megaStorage.upload(reservationId, uniqueName, file.buffer);

    const doc = this.docRepo.create({
      reservation_id: reservationId,
      uploaded_by: employeeId,
      original_name: file.originalname,
      stored_name: uniqueName,
      mime_type: file.mimetype,
      file_size: file.size,
      document_type: document_type || null,
      commentaire: commentaire || null,
      file_path: nodeHash,
    });
    const saved = await this.runTransaction(async (manager) =>
      manager.getRepository(ReservationDocument).save(doc),
    );

    await this.activityLog.log({
      employee_id: employeeId,
      department_id: employee.department_id,
      action: 'DOCUMENT_UPLOADED',
      details: {
        reservation_id: reservationId,
        document_id: saved.id,
        employee_code: employee.code,
        filename: file.originalname,
        file_size: file.size,
        mime_type: file.mimetype,
        document_type: document_type || null,
        timestamp: new Date().toISOString(),
      },
    });

    await this.notifyLogistique(
      'Nouveau justificatif déposé',
      `Un justificatif (${file.originalname}) a été déposé pour la réservation #${reservationId} par ${employee.full_name}`,
      'DOCUMENT_UPLOADED',
      reservationId,
      `/reservations/${reservationId}`,
      { employee_id: employeeId, code: employee.code, full_name: employee.full_name },
    );

    return this.mapDocumentResponse(saved, employee);
  }

  async listDocuments(reservationId: number, employeeId: number): Promise<DocumentResponseDto[]> {
    const reservation = await this.repo.findOne({ where: { id: reservationId } });
    if (!reservation) {
      throw new NotFoundException('Réservation non trouvée');
    }

    const employee = await this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: { department: true },
    });
    if (!employee) {
      throw new NotFoundException('Employé non trouvé');
    }

    const role = employee.department.role;
    const isOwner = reservation.employee_id === employeeId;
    if (!isOwner && role !== Role.LOGISTIQUE && role !== Role.ADMIN) {
      throw new ForbiddenException('Vous n\'êtes pas autorisé à consulter les documents de cette réservation');
    }

    const docs = await this.docRepo.find({
      where: { reservation_id: reservationId },
      relations: { uploader: true },
      order: { created_at: 'DESC' },
    });

    return docs.map((d) => this.mapDocumentResponse(d, d.uploader || undefined));
  }

  async getDocumentStream(
    reservationId: number,
    docId: number,
    employeeId: number,
  ): Promise<{ stream: NodeJS.ReadableStream; fileName: string; mimeType: string }> {
    const reservation = await this.repo.findOne({ where: { id: reservationId } });
    if (!reservation) {
      throw new NotFoundException('Réservation non trouvée');
    }

    const employee = await this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: { department: true },
    });
    if (!employee) {
      throw new NotFoundException('Employé non trouvé');
    }

    const role = employee.department.role;
    const isOwner = reservation.employee_id === employeeId;
    if (!isOwner && role !== Role.LOGISTIQUE && role !== Role.ADMIN) {
      throw new ForbiddenException('Vous n\'êtes pas autorisé à télécharger ce document');
    }

    const doc = await this.docRepo.findOne({ where: { id: docId, reservation_id: reservationId } });
    if (!doc) {
      throw new NotFoundException('Document non trouvé');
    }

    const stream = await this.megaStorage.getStream(doc.file_path);
    return { stream, fileName: doc.original_name, mimeType: doc.mime_type };
  }

  async deleteDocument(reservationId: number, docId: number, employeeId: number): Promise<void> {
    const reservation = await this.repo.findOne({ where: { id: reservationId } });
    if (!reservation) {
      throw new NotFoundException('Réservation non trouvée');
    }

    const employee = await this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: { department: true },
    });
    if (!employee) {
      throw new NotFoundException('Employé non trouvé');
    }

    const role = employee.department.role;
    if (role !== Role.LOGISTIQUE && role !== Role.ADMIN) {
      throw new ForbiddenException('Seuls les responsables Logistique et les Administrateurs peuvent supprimer des documents');
    }

    const doc = await this.docRepo.findOne({ where: { id: docId, reservation_id: reservationId } });
    if (!doc) {
      throw new NotFoundException('Document non trouvé');
    }

    await this.megaStorage.delete(doc.file_path);
    await this.runTransaction(async (manager) =>
      manager.getRepository(ReservationDocument).remove(doc),
    );

    await this.activityLog.log({
      employee_id: employeeId,
      department_id: employee.department_id,
      action: 'DOCUMENT_DELETED',
      details: {
        reservation_id: reservationId,
        document_id: docId,
        employee_code: employee.code,
        filename: doc.original_name,
        timestamp: new Date().toISOString(),
      },
    });

    await this.notifyLogistique(
      'Document supprimé',
      `Un document a été supprimé de la réservation #${reservationId}`,
      'DOCUMENT_DELETED',
      reservationId,
      `/reservations/${reservationId}`,
      { deleted_by: employee.full_name },
    );
  }

  private mapDocumentResponse(doc: ReservationDocument, uploader?: Employee): DocumentResponseDto {
    return {
      id: doc.id,
      reservation_id: doc.reservation_id,
      uploaded_by: doc.uploaded_by,
      original_name: doc.original_name,
      mime_type: doc.mime_type,
      file_size: doc.file_size,
      document_type: doc.document_type,
      commentaire: doc.commentaire,
      created_at: doc.created_at,
      uploader: uploader
        ? { id: uploader.id, full_name: uploader.full_name }
        : null,
    };
  }

  private async notifyLogistique(title: string, message: string, type: string, reservationId?: number, actionUrl?: string, sender?: Record<string, any>) {
    const logistiqueDept = await this.departmentRepo.findOne({ where: { role: Role.LOGISTIQUE } });
    if (!logistiqueDept) return;
    const employees = await this.employeeRepo.find({ where: { department_id: logistiqueDept.id, is_active: true } });
    if (employees.length === 0) return;
    await this.notifications.createMany(
      employees.map((emp) => ({
        reservation_id: reservationId,
        employee_id: emp.id,
        department_id: logistiqueDept.id,
        type,
        category: 'reservation' as const,
        priority: 'high',
        title,
        message,
        sender: sender || undefined,
        action_url: actionUrl || undefined,
      })),
    );
  }

  private async notifyEmployees(employeeIds: number[], title: string, message: string, type: string, reservationId?: number, actionUrl?: string, sender?: Record<string, any>) {
    if (employeeIds.length === 0) return;
    const employees = await this.employeeRepo.find({ where: { id: In(employeeIds) }, relations: { department: true } });
    if (employees.length === 0) return;
    await this.notifications.createMany(
      employees.map((emp) => ({
        reservation_id: reservationId,
        employee_id: emp.id,
        department_id: emp.department_id,
        type,
        category: 'reservation' as const,
        priority: 'medium',
        title,
        message,
        sender: sender || undefined,
        action_url: actionUrl || undefined,
      })),
    );
  }

  private mapResponse(r: Reservation): ReservationResponseDto {
    return {
      id: r.id,
      vehicleId: r.vehicle_id,
      employeeId: r.employee_id,
      status: r.status,
      approvedBy: r.approved_by,
      remarks: r.remarks,
      motif: r.motif,
      desired_delivery_date: r.desired_delivery_date,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      expiresAt: r.expires_at,
      approvedAt: r.approved_at,
      vehicleVin: r.vehicle?.vin || null,
      pdfFileName: r.pdf_file_name,
      pdfUploadedAt: r.pdf_uploaded_at,
      pdfUploadedBy: r.pdf_uploaded_by,
      pdfValidationStatus: r.pdf_validation_status,
      pdfValidatedAt: r.pdf_validated_at,
      pdfValidatedBy: r.pdf_validated_by,
      pdfRejectionReason: r.pdf_rejection_reason,
      expiredAt: r.expired_at,
      documentCount: r.documents?.length || 0,
      currentStep: this.getCurrentStep(r),
      vehicle: r.vehicle
        ? {
            id: r.vehicle.id,
            vin: r.vehicle.vin,
            marque: r.vehicle.marque,
            modele: r.vehicle.modele,
            version: r.vehicle.version,
            couleur_ext: r.vehicle.couleur_ext,
            current_emplacement: r.vehicle.current_emplacement,
            current_movement_date: r.vehicle.current_movement_date,
          }
        : null,
      employee: r.employee
        ? {
            id: r.employee.id,
            code: r.employee.code,
            full_name: r.employee.full_name,
            department: r.employee.department
              ? { name: r.employee.department.name, display_name: r.employee.department.display_name }
              : null,
          }
        : null,
      approvedByEmployee: r.approvedBy
        ? { id: r.approvedBy.id, code: r.approvedBy.code, full_name: r.approvedBy.full_name }
        : null,
      pdfUploadedByEmployee: r.pdfUploadedBy
        ? { id: r.pdfUploadedBy.id, code: r.pdfUploadedBy.code, full_name: r.pdfUploadedBy.full_name }
        : null,
      pdfValidatedByEmployee: r.pdfValidatedBy
        ? { id: r.pdfValidatedBy.id, code: r.pdfValidatedBy.code, full_name: r.pdfValidatedBy.full_name }
        : null,
    };
  }

  private getCurrentStep(r: Reservation): string {
    if (r.status === 'PENDING') return 'En attente de validation';
    if (r.status === 'APPROVED') {
      return r.pdf_validation_status === 'NONE'
        ? 'En attente du document d\'affectation'
        : r.pdf_validation_status === 'PENDING'
          ? 'Document en cours de validation'
          : r.pdf_validation_status === 'APPROVED'
            ? 'Validé'
            : 'Document refusé';
    }
    if (r.status === 'REJECTED') return 'Refusée';
    if (r.status === 'COMPLETED') return 'Terminée';
    if (r.status === 'EXPIRED') return 'Expirée';
    return '—';
  }
}






