import { ReservationStatus, PdfValidationStatus } from '../reservation.entity';

export class ReservationResponseDto {
  id: number;
  vehicleId: number;
  employeeId: number;
  status: ReservationStatus;
  approvedBy: number | null;
  remarks: string | null;
  motif: string;
  desired_delivery_date: Date | null;
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date | null;
  approvedAt: Date | null;
  vehicleVin: string | null;

  pdfFileName: string | null;
  pdfUploadedAt: Date | null;
  pdfUploadedBy: number | null;
  pdfValidationStatus: PdfValidationStatus;
  pdfValidatedAt: Date | null;
  pdfValidatedBy: number | null;
  pdfRejectionReason: string | null;

  expiredAt: Date | null;

  documentCount: number;

  currentStep: string;

  vehicle: {
    id: number;
    vin: string;
    marque: string | null;
    modele: string | null;
    version: string | null;
    couleur_ext: string | null;
    current_emplacement: string | null;
    current_movement_date: Date | null;
  } | null;

  employee: {
    id: number;
    code: string;
    full_name: string;
    department: { name: string; display_name: string | null } | null;
  } | null;

  approvedByEmployee: {
    id: number;
    code: string;
    full_name: string;
  } | null;

  pdfUploadedByEmployee: {
    id: number;
    code: string;
    full_name: string;
  } | null;

  pdfValidatedByEmployee: {
    id: number;
    code: string;
    full_name: string;
  } | null;
}
