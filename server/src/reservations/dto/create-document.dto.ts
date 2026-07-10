import { IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDocumentDto {
  @ApiPropertyOptional({ description: 'Type de document', maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  document_type?: string;

  @ApiPropertyOptional({ description: 'Commentaire sur le document', maxLength: 1000 })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  commentaire?: string;
}
