import { IsString, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RejectReservationDto {
  @ApiProperty({ description: 'Raison du refus (10 à 500 caractères)', minLength: 10, maxLength: 500 })
  @IsString()
  @MinLength(10, { message: 'La raison doit contenir au moins 10 caractères' })
  @MaxLength(500, { message: 'La raison ne peut pas dépasser 500 caractères' })
  reason: string;
}
