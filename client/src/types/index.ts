export interface Vehicle {
  id: number;
  vin: string;
  commande: string | null;
  stock: string | null;
  marque: string | null;
  modele: string | null;
  version: string | null;
  code_couleur_ext: string | null;
  couleur_ext: string | null;
  code_couleur_int: string | null;
  couleur_int: string | null;
  affectation: string | null;
  date_affectation: string | null;
  current_emplacement: string | null;
  current_movement_date: string | null;
  current_cause: string | null;
  last_source: string | null;
  created_at: string;
  updated_at: string;
}

export interface VehicleMovement {
  id: number;
  vin: string;
  emplacement: string;
  movement_date: string | null;
  cause: string | null;
  source: string;
  created_at: string;
}

export interface SearchResult {
  found: boolean;
  status: string;
  vehicle: Vehicle;
  chassis: string | null;
  movements: VehicleMovement[];
  latest: {
    emplacement: string;
    date: string | null;
    cause: string | null;
  } | null;
}

export interface ImportLog {
  id: number;
  file_name: string;
  file_type: string;
  status: string;
  rows_imported: number;
  sheets_count: number;
  details: Record<string, number> | null;
  uploaded_at: string;
}

export interface DashboardStats {
  totalVehicles: number;
  totalImports: number;
  totalSearches: number;
  successfulSearches: number;
  failedSearches: number;
  todaySearches: number;
  achatImport: { status: string; date: string | null; rows: number };
  mvtImport: { status: string; date: string | null; rows: number };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta: { timestamp: string; duration: number };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ImportDataRow {
  id: number;
  sheet_name: string;
  row_number: number;
  vin: string;
  col_data: Record<string, string | null>;
}

export interface ImportDataResponse {
  items: ImportDataRow[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  sheets: { name: string; rows: number }[];
}

export interface SearchHistoryItem {
  id: number;
  search_value: string;
  search_type: string;
  result: string | null;
  searched_at: string;
}

export interface ActivityItem {
  id: number;
  action: string;
  details: Record<string, unknown> | null;
  employee_name: string;
  department_name: string;
  created_at: string;
}

export interface LastImportInfo {
  file_name: string;
  uploaded_at: string;
  rows_imported: number;
}

export interface AdminDashboardData {
  totalVehicles: number;
  employees: number;
  departments: number;
  lastImport: LastImportInfo | null;
  activeSessions: number;
  recentActivities: ActivityItem[];
}

export interface LogistiqueDashboardData {
  totalVehicles: number;
  locatedVehicles: number;
  vehiclesWithoutLocation: number;
  lastImport: LastImportInfo | null;
}

export type ReservationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXPIRED' | 'COMPLETED';

export type PdfValidationStatus = 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED';

export interface Reservation {
  id: number;
  vehicleId: number;
  employeeId: number;
  status: ReservationStatus;
  approvedBy: number | null;
  remarks: string | null;
  motif: string;
  desired_delivery_date: string | null;
  createdAt: string;
  updatedAt: string;
  expiresAt: string | null;
  approvedAt: string | null;
  vehicleVin: string | null;

  pdfFileName: string | null;
  pdfStoragePath: string | null;
  pdfUploadedAt: string | null;
  pdfUploadedBy: number | null;
  pdfValidationStatus: PdfValidationStatus;
  pdfValidatedAt: string | null;
  pdfValidatedBy: number | null;
  pdfRejectionReason: string | null;

  expiredAt: string | null;

  documentCount: number;

  currentStep?: string;

  vehicle: {
    id: number;
    vin: string;
    marque: string | null;
    modele: string | null;
    version: string | null;
    couleur_ext?: string | null;
    current_emplacement: string | null;
    current_movement_date: string | null;
  } | null;
  employee: {
    id: number;
    code: string;
    full_name: string;
    department?: { name: string; display_name: string | null } | null;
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

export interface ReservationDocument {
  id: number;
  reservation_id: number;
  uploaded_by: number;
  original_name: string;
  mime_type: string;
  file_size: number;
  document_type: string | null;
  commentaire: string | null;
  created_at: string;
  uploader?: { id: number; full_name: string } | null;
}

export interface ReservationStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  expired: number;
  completed: number;
}

export interface NotificationItem {
  id: number;
  reservation_id: number | null;
  employee_id: number;
  department_id: number;
  type: string;
  category: string;
  priority: string;
  title: string;
  message: string;
  sender: Record<string, any> | null;
  receiver: Record<string, any> | null;
  is_read: boolean;
  read_at: string | null;
  action_url: string | null;
  created_at: string;
}

export interface UnreadStats {
  total: number;
  byCategory: Record<string, number>;
}

export interface CatalogueVehicle {
  id: number;
  marque: string | null;
  modele: string | null;
  version: string | null;
  couleur: string | null;
  emplacement_actuel: string | null;
}

export interface FilterValues {
  marques: string[];
  modeles: string[];
  versions: string[];
  couleurs: string[];
  emplacements: string[];
}

export interface CatalogueFilters {
  page?: number;
  limit?: number;
  search?: string;
  marque?: string;
  modele?: string;
  version?: string;
  couleur?: string;
  emplacement?: string;
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}

export interface NotificationFilters {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  type?: string;
  is_read?: boolean;
  date_from?: string;
  date_to?: string;
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}

export interface TimelineEvent {
  id: number;
  action: string;
  employee_name: string;
  department_name: string;
  details: Record<string, unknown> | null;
  created_at: string;
}

export interface ReservationFilters {
  page?: number;
  limit?: number;
  status?: ReservationStatus;
  search?: string;
  employee_id?: number;
  brand?: string;
  model?: string;
  date_from?: string;
  date_to?: string;
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}
