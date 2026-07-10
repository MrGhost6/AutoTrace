import api from './api';
import type { ApiResponse } from '../types';
import type { CatalogImage } from '../types/catalog-images';

export const catalogImagesApi = {
  getAll: (brand?: string, model?: string, version?: string) => {
    const params: Record<string, string> = {};
    if (brand) params.brand = brand;
    if (model) params.model = model;
    if (version) params.version = version;
    return api.get<ApiResponse<CatalogImage[]>>('/catalog-images', { params }).then((r) => r.data.data);
  },

  getById: (id: number) =>
    api.get<ApiResponse<CatalogImage>>(`/catalog-images/${id}`).then((r) => r.data.data),

  create: (brand: string, model: string, version: string | undefined, image: File) => {
    const fd = new FormData();
    fd.append('brand', brand);
    fd.append('model', model);
    if (version) fd.append('version', version);
    fd.append('image', image);
    return api.post<ApiResponse<CatalogImage>>('/catalog-images', fd).then((r) => r.data.data);
  },

  update: (id: number, brand: string, model: string, version: string | undefined, image?: File) => {
    const fd = new FormData();
    fd.append('brand', brand);
    fd.append('model', model);
    if (version) fd.append('version', version);
    if (image) fd.append('image', image);
    return api.put<ApiResponse<CatalogImage>>(`/catalog-images/${id}`, fd).then((r) => r.data.data);
  },

  remove: (id: number) =>
    api.delete<ApiResponse<{ message: string }>>(`/catalog-images/${id}`).then((r) => r.data.data),

  getImageUrl: (imagePath: string) => `/api/v1/catalog-images/file/${imagePath}`,
};
