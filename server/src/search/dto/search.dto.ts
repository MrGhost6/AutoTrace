import { IsString, IsIn, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SearchDto {
  @ApiProperty({ description: 'Terme de recherche (VIN ou Châssis)' })
  @IsString()
  @IsNotEmpty()
  q: string;

  @ApiProperty({ enum: ['vin', 'chassis'], description: 'Type de recherche' })
  @IsString()
  @IsIn(['vin', 'chassis'])
  type: 'vin' | 'chassis';
}
