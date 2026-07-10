import axios from 'axios';
import type {
  ApiResponse,
  PaginatedResponse,
  DashboardStats,
  ImportLog,
  ImportDataResponse,
  SearchResult,
  SearchHistoryItem,
  AdminDashboardData,
  LogistiqueDashboardData,
  Reservation,
  ReservationStats,
  ReservationFilters,
  NotificationItem,
  NotificationFilters,
  UnreadStats,
  TimelineEvent,
  CatalogueVehicle,
  CatalogueFilters,
  FilterValues,
} from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const message =
      error.response?.data?.error?.message ||
      error.message ||
      'Une erreur est survenue';
    return Promise.reject(new Error(message));
  },
);

export const dashboardApi = {
  getStats: () =>
    api.get<ApiResponse<DashboardStats>>('/dashboard/stats').then((r) => r.data.data),
  getLatestImports: () =>
    api.get<ApiResponse<ImportLog[]>>('/dashboard/latest-imports').then((r) => r.data.data),
  getDashboard: () =>
    api.get<ApiResponse<AdminDashboardData | LogistiqueDashboardData>>('/dashboard').then((r) => r.data.data),
};

export const importsApi = {
  upload: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return api
      .post<ApiResponse<ImportLog>>('/imports/upload', fd)
      .then((r) => r.data.data);
  },
  uploadAchat: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return api
      .post<ApiResponse<ImportLog>>('/imports/achat', fd)
      .then((r) => r.data.data);
  },
  uploadMvtFiat: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return api
      .post<ApiResponse<ImportLog>>('/imports/mvt-fiat', fd)
      .then((r) => r.data.data);
  },
  getHistory: (page = 1, limit = 10) =>
    api
      .get<ApiResponse<PaginatedResponse<ImportLog>>>('/imports/history', {
        params: { page, limit },
      })
      .then((r) => r.data.data),
  getImportData: (id: number, page = 1, limit = 100, sheet?: string) =>
    api
      .get<ApiResponse<ImportDataResponse>>(`/imports/${id}/data`, {
        params: { page, limit, ...(sheet ? { sheet } : {}) },
      })
      .then((r) => r.data.data),
};

export const searchApi = {
  search: (q: string, type: 'vin' | 'chassis') =>
    api
      .get<ApiResponse<SearchResult>>('/search', { params: { q, type } })
      .then((r) => r.data.data),
  getHistory: (page = 1, limit = 20) =>
    api
      .get<ApiResponse<PaginatedResponse<SearchHistoryItem>>>('/search/history', {
        params: { page, limit },
      })
      .then((r) => r.data.data),
};

export const reservationsApi = {
  create: (vehicleId: number, motif?: string, remarks?: string, desired_delivery_date?: string) =>
    api.post<ApiResponse<Reservation>>('/reservations', { vehicleId, motif, remarks, desired_delivery_date }).then((r) => r.data.data),
  findByVehicle: (vehicleId: number) =>
    api.get<ApiResponse<Reservation | null>>(`/reservations/vehicle/${vehicleId}`).then((r) => r.data.data),
  getAll: (filters: ReservationFilters = {}) =>
    api.get<ApiResponse<PaginatedResponse<Reservation>>>('/reservations', { params: filters }).then((r) => r.data.data),
  getById: (id: number) =>
    api.get<ApiResponse<Reservation>>(`/reservations/${id}`).then((r) => r.data.data),
  getStats: () =>
    api.get<ApiResponse<ReservationStats>>('/reservations/stats').then((r) => r.data.data),
  approve: (id: number) =>
    api.patch<ApiResponse<Reservation>>(`/reservations/${id}/approve`).then((r) => r.data.data),
  reject: (id: number, reason: string) =>
    api.patch<ApiResponse<Reservation>>(`/reservations/${id}/reject`, { reason }).then((r) => r.data.data),
  extend: (id: number) =>
    api.patch<ApiResponse<Reservation>>(`/reservations/${id}/extend`).then((r) => r.data.data),
  uploadPdf: (id: number, file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return api.post<ApiResponse<Reservation>>(`/reservations/${id}/upload-pdf`, fd).then((r) => r.data.data);
  },
  downloadPdfUrl: (id: number) => `/api/v1/reservations/${id}/download-pdf`,
  downloadPdf: async (id: number, filename: string) => {
    await downloadBlob(`/reservations/${id}/download-pdf`, filename);
  },
  validatePdf: (id: number) =>
    api.patch<ApiResponse<Reservation>>(`/reservations/${id}/validate-pdf`).then((r) => r.data.data),
  rejectPdf: (id: number, reason: string) =>
    api.patch<ApiResponse<Reservation>>(`/reservations/${id}/reject-pdf`, { reason }).then((r) => r.data.data),
  getTimeline: (id: number) =>
    api.get<ApiResponse<TimelineEvent[]>>(`/reservations/${id}/timeline`).then((r) => r.data.data),
};

export const documentsApi = {
  list: (reservationId: number) =>
    api.get<ApiResponse<ReservationDocument[]>>(`/reservations/${reservationId}/documents`).then((r) => r.data.data),
  upload: (reservationId: number, file: File, document_type?: string, commentaire?: string) => {
    const fd = new FormData();
    fd.append('file', file);
    if (document_type) fd.append('document_type', document_type);
    if (commentaire) fd.append('commentaire', commentaire);
    return api.post<ApiResponse<ReservationDocument>>(`/reservations/${reservationId}/documents`, fd).then((r) => r.data.data);
  },
  downloadUrl: (reservationId: number, docId: number) => `/api/v1/reservations/${reservationId}/documents/${docId}/download`,
  download: async (reservationId: number, docId: number, filename: string) => {
    await downloadBlob(`/reservations/${reservationId}/documents/${docId}/download`, filename);
  },
  remove: (reservationId: number, docId: number) =>
    api.delete(`/reservations/${reservationId}/documents/${docId}`),
};

async function downloadBlob(url: string, filename: string) {
  const res = await api.get(url, { responseType: 'blob' });
  if (!res.data || res.data.size === 0) throw new Error('Fichier vide ou introuvable');
  const blobUrl = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement('a');
  link.href = blobUrl;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
}

export { downloadBlob };

export const notificationsApi = {
  getAll: (filters: NotificationFilters = {}) =>
    api.get<ApiResponse<PaginatedResponse<NotificationItem>>>('/notifications', { params: filters }).then((r) => r.data.data),
  getUnread: () =>
    api.get<ApiResponse<NotificationItem[]>>('/notifications/unread').then((r) => r.data.data),
  getUnreadCount: () =>
    api.get<ApiResponse<{ count: number }>>('/notifications/unread-count').then((r) => r.data.data.count),
  getUnreadStats: () =>
    api.get<ApiResponse<UnreadStats>>('/notifications/unread-stats').then((r) => r.data.data),
  markAsRead: (id: number) =>
    api.patch(`/notifications/${id}/read`),
  markAllAsRead: () =>
    api.patch<ApiResponse<{ count: number }>>('/notifications/read-all').then((r) => r.data.data.count),
  remove: (id: number) =>
    api.delete(`/notifications/${id}`),
};

export const catalogueApi = {
  getVehicles: (filters: CatalogueFilters = {}) =>
    api.get<ApiResponse<PaginatedResponse<CatalogueVehicle>>>('/catalogue', { params: filters }).then((r) => r.data.data),
  getFilters: () =>
    api.get<ApiResponse<FilterValues>>('/catalogue/filters').then((r) => r.data.data),
};

export default api;
