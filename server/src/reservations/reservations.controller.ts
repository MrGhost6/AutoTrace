import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards,
  Req, ParseIntPipe, UseInterceptors, UploadedFile, Res, Header,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery, ApiConsumes } from '@nestjs/swagger';
import { ReservationsService } from './reservations.service';
import { ReservationsTimelineService } from './reservations-timeline.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { RejectReservationDto } from './dto/reject-reservation.dto';
import { RejectPdfDto } from './dto/reject-pdf.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { CreateDocumentDto } from './dto/create-document.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../departments/department.entity';
import type { JwtPayload } from '../auth/jwt.strategy';

@ApiTags('Réservations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/reservations')
export class ReservationsController {
  constructor(
    private readonly service: ReservationsService,
    private readonly timelineService: ReservationsTimelineService,
  ) {}

  @Post()
  async create(@Body() dto: CreateReservationDto, @Req() req: { user: JwtPayload }) {
    return this.service.create(dto, req.user.employeeId);
  }

  @Get()
  @ApiOperation({ summary: 'Liste paginée des réservations' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'employee_id', required: false, type: Number })
  @ApiQuery({ name: 'brand', required: false, type: String })
  @ApiQuery({ name: 'model', required: false, type: String })
  @ApiQuery({ name: 'date_from', required: false, type: String })
  @ApiQuery({ name: 'date_to', required: false, type: String })
  @ApiQuery({ name: 'sort_by', required: false, type: String })
  @ApiQuery({ name: 'sort_order', required: false, type: String })
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('employee_id') employee_id?: number,
    @Query('brand') brand?: string,
    @Query('model') model?: string,
    @Query('date_from') date_from?: string,
    @Query('date_to') date_to?: string,
    @Query('sort_by') sort_by?: string,
    @Query('sort_order') sort_order?: string,
  ) {
    return this.service.findAllPaginated({
      page: +page, limit: +limit, status: status as any,
      search, employee_id: employee_id ? +employee_id : undefined,
      brand, model,
      date_from, date_to, sort_by, sort_order: sort_order as 'ASC' | 'DESC' | undefined,
    });
  }

  @Get('stats')
  @UseGuards(RolesGuard)
  @Roles(Role.LOGISTIQUE, Role.ADMIN)
  async getStats() {
    return this.service.getStats();
  }

  @Get('vehicle/:vehicleId')
  async findByVehicle(@Param('vehicleId', ParseIntPipe) vehicleId: number) {
    return this.service.findByVehicle(vehicleId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.service.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.LOGISTIQUE, Role.ADMIN)
  async update(@Param('id') id: string, @Body() data: UpdateReservationDto, @Req() req: { user: JwtPayload }) {
    return this.service.update(+id, data, req.user.employeeId, req.user.departmentId);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.LOGISTIQUE, Role.ADMIN)
  async remove(@Param('id') id: string, @Req() req: { user: JwtPayload }) {
    return this.service.remove(+id, req.user.employeeId, req.user.departmentId);
  }

  @Patch(':id/approve')
  @UseGuards(RolesGuard)
  @Roles(Role.LOGISTIQUE, Role.ADMIN)
  async approve(@Param('id') id: string, @Req() req: { user: JwtPayload }) {
    return this.service.approve(+id, req.user.employeeId);
  }

  @Patch(':id/reject')
  @UseGuards(RolesGuard)
  @Roles(Role.LOGISTIQUE, Role.ADMIN)
  async reject(
    @Param('id') id: string,
    @Body() dto: RejectReservationDto,
    @Req() req: { user: JwtPayload },
  ) {
    return this.service.reject(+id, req.user.employeeId, dto);
  }

  @Patch(':id/extend')
  @UseGuards(RolesGuard)
  @Roles(Role.LOGISTIQUE, Role.ADMIN)
  async extend(@Param('id') id: string, @Req() req: { user: JwtPayload }) {
    return this.service.extend(+id, req.user.employeeId);
  }

  @Post(':id/upload-pdf')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 } }))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Téléverser le PDF d\'affectation' })
  async uploadPdf(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: { user: JwtPayload },
  ) {
    if (!file) {
      throw new BadRequestException('Aucun fichier sélectionné');
    }
    return this.service.uploadPdf(+id, req.user.employeeId, file);
  }

  @Get(':id/download-pdf')
  @Header('Content-Type', 'application/pdf')
  async downloadPdf(@Param('id') id: string, @Req() req: { user: JwtPayload }, @Res({ passthrough: true }) res: Response) {
    const result = await this.service.getPdfStream(+id, req.user.employeeId);
    res.setHeader('Content-Disposition', `attachment; filename="${result.fileName}"`);
    result.stream.pipe(res);
  }

  @Patch(':id/validate-pdf')
  @UseGuards(RolesGuard)
  @Roles(Role.LOGISTIQUE, Role.ADMIN)
  async validatePdf(@Param('id') id: string, @Req() req: { user: JwtPayload }) {
    return this.service.validatePdf(+id, req.user.employeeId);
  }

  @Patch(':id/reject-pdf')
  @UseGuards(RolesGuard)
  @Roles(Role.LOGISTIQUE, Role.ADMIN)
  async rejectPdf(
    @Param('id') id: string,
    @Body() dto: RejectPdfDto,
    @Req() req: { user: JwtPayload },
  ) {
    return this.service.rejectPdf(+id, req.user.employeeId, dto);
  }

  @Post(':id/documents')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 } }))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Déposer un justificatif pour une réservation' })
  async uploadDocument(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: CreateDocumentDto,
    @Req() req: { user: JwtPayload },
  ) {
    if (!file) {
      throw new BadRequestException('Aucun fichier sélectionné');
    }
    return this.service.uploadDocument(id, req.user.employeeId, file, dto.document_type, dto.commentaire);
  }

  @Get(':id/documents')
  @ApiOperation({ summary: 'Liste des justificatifs d\'une réservation' })
  async listDocuments(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: JwtPayload },
  ) {
    return this.service.listDocuments(id, req.user.employeeId);
  }

  @Get(':id/documents/:docId/download')
  @ApiOperation({ summary: 'Télécharger un justificatif' })
  async downloadDocument(
    @Param('id', ParseIntPipe) id: number,
    @Param('docId', ParseIntPipe) docId: number,
    @Req() req: { user: JwtPayload },
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.service.getDocumentStream(id, docId, req.user.employeeId);
    res.setHeader('Content-Type', result.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${result.fileName}"`);
    result.stream.pipe(res);
  }

  @Delete(':id/documents/:docId')
  @UseGuards(RolesGuard)
  @Roles(Role.LOGISTIQUE, Role.ADMIN)
  @ApiOperation({ summary: 'Supprimer un justificatif (Logistique/Admin uniquement)' })
  async deleteDocument(
    @Param('id', ParseIntPipe) id: number,
    @Param('docId', ParseIntPipe) docId: number,
    @Req() req: { user: JwtPayload },
  ) {
    await this.service.deleteDocument(id, docId, req.user.employeeId);
    return { message: 'Document supprimé avec succès' };
  }

  @Get(':id/timeline')
  @ApiOperation({ summary: 'Timeline des événements d\'une réservation' })
  async getTimeline(
    @Param('id') id: string,
    @Req() req: { user: JwtPayload },
  ) {
    return this.timelineService.getTimeline(+id, {
      employeeId: req.user.employeeId,
      role: req.user.role,
    });
  }
}
