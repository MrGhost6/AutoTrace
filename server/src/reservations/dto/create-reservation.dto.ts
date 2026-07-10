import { IsInt, IsNotEmpty, IsOptional, IsString, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateReservationDto {
  @ApiProperty({ description: 'ID du véhicule à réserver' })
  @IsInt()
  @IsNotEmpty()
  vehicleId: number;

  @ApiProperty({ description: 'Motif de la réservation' })
  @IsString()
  @IsNotEmpty()
  motif: string;

  @ApiPropertyOptional({ description: 'Remarques complémentaires' })
  @IsString()
  @IsOptional()
  remarks?: string;

  @ApiPropertyOptional({ description: 'Date de livraison souhaitée (ISO 8601)' })
  @IsDateString()
  @IsOptional()
  desired_delivery_date?: string;
}
