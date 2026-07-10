import api from './api';
import type { ApiResponse, PaginatedResponse } from '../types';
import type { CatalogItem, CatalogFilterValues, CatalogParams } from '../types/catalog';
import type { Vehicle } from '../types';

export const catalogApi = {
  getAll: (params?: CatalogParams) =>
    api
      .get<ApiResponse<PaginatedResponse<CatalogItem>>>('/catalog', { params })
      .then((r) => r.data.data),

  getFilters: () =>
    api
      .get<ApiResponse<CatalogFilterValues>>('/catalog/filters')
      .then((r) => r.data.data),

  getById: (id: number) =>
    api
      .get<ApiResponse<CatalogItem>>(`/catalog/${id}`)
      .then((r) => r.data.data),

  getVehiclesByBrandModel: (brand: string, model: string) =>
    api
      .get<Vehicle[]>(`/vehicles/brand/${encodeURIComponent(brand)}/model/${encodeURIComponent(model)}`)
      .then((r) => r.data),
};
