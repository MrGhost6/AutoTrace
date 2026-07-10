import api from './api';
import type { ApiResponse } from '../types';
import type { PdfCatalogData } from '../utils/pdf-data';

export const catalogCommercialApi = {
  getCatalogue: () =>
    api.get<ApiResponse<PdfCatalogData>>('/catalog-commercial').then((r) => r.data.data),
};
