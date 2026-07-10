import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vehicle } from '../vehicles/entities/vehicle.entity';

export interface CatalogueFilter {
  page: number;
  limit: number;
  search?: string;
  marque?: string;
  modele?: string;
  version?: string;
  couleur?: string;
  emplacement?: string;
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}

export interface CatalogueVehicleDto {
  id: number;
  marque: string | null;
  modele: string | null;
  version: string | null;
  couleur: string | null;
  emplacement_actuel: string | null;
}

export interface FilterValuesDto {
  marques: string[];
  modeles: string[];
  versions: string[];
  couleurs: string[];
  emplacements: string[];
}

const SORTABLE_COLUMNS = ['marque', 'modele', 'version', 'couleur', 'emplacement'];

@Injectable()
export class CatalogueService {
  constructor(
    @InjectRepository(Vehicle)
    private readonly vehicleRepo: Repository<Vehicle>,
  ) {}

  async getCatalogue(filters: CatalogueFilter) {
    const { page, limit, search, marque, modele, version, couleur, emplacement, sort_by, sort_order } = filters;

    const qb = this.vehicleRepo
      .createQueryBuilder('v')
      .andWhere('v.marque IS NOT NULL AND v.marque != \'\'');

    if (search) {
      qb.andWhere(
        '(v.marque LIKE :search OR v.modele LIKE :search OR v.version LIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (marque) qb.andWhere('v.marque = :marque', { marque });
    if (modele) qb.andWhere('v.modele = :modele', { modele });
    if (version) qb.andWhere('v.version = :version', { version });
    if (couleur) qb.andWhere('v.couleur_ext = :couleur', { couleur });
    if (emplacement) qb.andWhere('v.current_emplacement = :emplacement', { emplacement });

    const columnMap: Record<string, string> = {
      marque: 'v.marque',
      modele: 'v.modele',
      version: 'v.version',
      couleur: 'v.couleur_ext',
      emplacement: 'v.current_emplacement',
    };

    if (sort_by && columnMap[sort_by]) {
      qb.orderBy(columnMap[sort_by], sort_order === 'ASC' ? 'ASC' : 'DESC');
    } else {
      qb.orderBy('v.marque', 'ASC');
    }

    const total = await qb.getCount();

    qb.skip((page - 1) * limit).take(limit);

    const vehicles = await qb.getMany();

    const items: CatalogueVehicleDto[] = vehicles.map((v) => ({
      id: v.id,
      marque: v.marque,
      modele: v.modele,
      version: v.version,
      couleur: v.couleur_ext,
      emplacement_actuel: v.current_emplacement,
    }));

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getFilterValues(): Promise<FilterValuesDto> {
    const [marques, modeles, versions, couleurs, emplacements] = await Promise.all([
      this.vehicleRepo
        .createQueryBuilder('v')
        .select('DISTINCT v.marque', 'value')
        .where('v.marque IS NOT NULL')
        .orderBy('v.marque', 'ASC')
        .getRawMany<{ value: string }>(),
      this.vehicleRepo
        .createQueryBuilder('v')
        .select('DISTINCT v.modele', 'value')
        .where('v.modele IS NOT NULL')
        .orderBy('v.modele', 'ASC')
        .getRawMany<{ value: string }>(),
      this.vehicleRepo
        .createQueryBuilder('v')
        .select('DISTINCT v.version', 'value')
        .where('v.version IS NOT NULL')
        .orderBy('v.version', 'ASC')
        .getRawMany<{ value: string }>(),
      this.vehicleRepo
        .createQueryBuilder('v')
        .select('DISTINCT v.couleur_ext', 'value')
        .where('v.couleur_ext IS NOT NULL')
        .orderBy('v.couleur_ext', 'ASC')
        .getRawMany<{ value: string }>(),
      this.vehicleRepo
        .createQueryBuilder('v')
        .select('DISTINCT v.current_emplacement', 'value')
        .where('v.current_emplacement IS NOT NULL')
        .orderBy('v.current_emplacement', 'ASC')
        .getRawMany<{ value: string }>(),
    ]);

    return {
      marques: marques.map((r) => r.value),
      modeles: modeles.map((r) => r.value),
      versions: versions.map((r) => r.value),
      couleurs: couleurs.map((r) => r.value),
      emplacements: emplacements.map((r) => r.value),
    };
  }
}
