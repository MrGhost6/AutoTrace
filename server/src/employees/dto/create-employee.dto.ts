import { IsString, IsNotEmpty, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateEmployeeDto {
  @ApiProperty({ description: 'Nom complet de l\'employé' })
  @IsString()
  @IsNotEmpty()
  full_name: string;

  @ApiProperty({ description: 'ID du département de rattachement' })
  @IsInt()
  @IsNotEmpty()
  department_id: number;
}
