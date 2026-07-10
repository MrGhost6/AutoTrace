import { IsOptional, IsString, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateReservationDto {
  @ApiProperty({ required: false, description: 'Motif de la réservation' })
  @IsOptional()
  @IsString()
  motif?: string;

  @ApiProperty({ required: false, description: 'Remarques' })
  @IsOptional()
  @IsString()
  remarks?: string;

  @ApiProperty({ required: false, description: 'Date de livraison souhaitée (ISO 8601)' })
  @IsOptional()
  @IsDateString()
  desired_delivery_date?: string;
}
