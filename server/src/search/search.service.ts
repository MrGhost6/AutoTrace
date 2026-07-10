import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SearchHistory } from './entities/search-history.entity';
import { VehicleMovement } from '../vehicles/entities/vehicle-movement.entity';
import { VehiclesService } from '../vehicles/vehicles.service';

@Injectable()
export class SearchService {
  constructor(
    @InjectRepository(SearchHistory)
    private readonly searchHistoryRepo: Repository<SearchHistory>,
    @InjectRepository(VehicleMovement)
    private readonly movementRepo: Repository<VehicleMovement>,
    private readonly vehiclesService: VehiclesService,
  ) {}

  async search(q: string, type: 'vin' | 'chassis') {
    try {
      let vehicle;
      if (type === 'vin') {
        vehicle = await this.vehiclesService.findByVin(q);
      } else {
        vehicle = await this.vehiclesService.findByChassis(q);
      }

      const chassis = vehicle.vin.length === 17 ? vehicle.vin.slice(-8) : null;

      const allMovements = await this.movementRepo.find({
        where: { vin: vehicle.vin },
        order: { movement_date: 'DESC' },
      });

      let latest = null;
      let status = 'Non localisé';

      if (allMovements.length > 0) {
        const first = allMovements[0];
        latest = {
          emplacement: first.emplacement,
          date: first.movement_date,
          cause: first.cause,
        };
        status = first.movement_date ? 'Trouvé' : 'En stock';
      }

      await this.logSearch(q, type, status);

      return {
        found: true,
        status,
        vehicle: {
          ...vehicle,
          chassis,
        },
        chassis,
        movements: allMovements,
        latest,
      };
    } catch (error) {
      await this.logSearch(q, type, null);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new NotFoundException(
        `Aucun résultat trouvé pour "${q}". Vérifiez le terme saisi.`,
      );
    }
  }

  private async logSearch(term: string, type: string, result: string | null) {
    try {
      const log = this.searchHistoryRepo.create({
        search_value: term,
        search_type: type,
        result,
      });
      await this.searchHistoryRepo.save(log);
    } catch {}
  }

  async getHistory(page = 1, limit = 20) {
    const [items, total] = await this.searchHistoryRepo.findAndCount({
      order: { searched_at: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }
}
