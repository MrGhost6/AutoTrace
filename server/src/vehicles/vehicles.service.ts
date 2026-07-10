import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Vehicle } from './entities/vehicle.entity';
import { VehicleMovement } from './entities/vehicle-movement.entity';

@Injectable()
export class VehiclesService {
  constructor(
    @InjectRepository(Vehicle)
    private readonly vehicleRepo: Repository<Vehicle>,
    @InjectRepository(VehicleMovement)
    private readonly movementRepo: Repository<VehicleMovement>,
  ) {}

  async findByVin(vin: string): Promise<Vehicle> {
    const vehicle = await this.vehicleRepo.findOne({ where: { vin } });
    if (!vehicle) {
      throw new NotFoundException(`Aucun véhicule trouvé avec le VIN ${vin}`);
    }
    return vehicle;
  }

  async findByChassis(chassis: string): Promise<Vehicle> {
    const vehicle = await this.vehicleRepo.findOne({
      where: { vin: Like(`%${chassis}`) },
    });
    if (!vehicle) {
      throw new NotFoundException(
        `Aucun véhicule trouvé avec le châssis ${chassis}`,
      );
    }
    return vehicle;
  }

  async findByVinOrChassis(term: string): Promise<Vehicle | null> {
    return (
      (await this.vehicleRepo.findOne({ where: { vin: term } })) ||
      (await this.vehicleRepo.findOne({
        where: { vin: Like(`%${term}`) },
      })) ||
      null
    );
  }

  async getMovements(vin: string): Promise<VehicleMovement[]> {
    return this.movementRepo.find({
      where: { vin },
      order: { movement_date: 'DESC' },
    });
  }

  async getFullVehicleDetails(id: number): Promise<Vehicle> {
    const vehicle = await this.vehicleRepo.findOne({ where: { id } });
    if (!vehicle) {
      throw new NotFoundException('Véhicule non trouvé');
    }
    return vehicle;
  }

  async findByBrandAndModel(brand: string, model: string): Promise<Vehicle[]> {
    return this.vehicleRepo.find({
      where: { marque: brand, modele: model },
      order: { version: 'ASC', couleur_ext: 'ASC' },
    });
  }

  async getStats(): Promise<{
    totalVehicles: number;
    totalMovements: number;
  }> {
    const totalVehicles = await this.vehicleRepo.count();
    const totalMovements = await this.movementRepo.count();
    return { totalVehicles, totalMovements };
  }
}
