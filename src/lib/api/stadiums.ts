import api from './client';

export interface Stadium {
  id: string;
  name: string;
  address: string | null;
  city: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  description: string | null;
  capacity: number | null;
  sport_types: string[];
  amenities: string[];
  photos: string[];
  owner_id: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface StadiumsResponse {
  data: Stadium[];
  total: number;
  page: number;
  limit: number;
}

export const stadiumsApi = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    city?: string;
    sport_type?: string;
    search?: string;
    sort_by?: string;
    sort_order?: string;
  }): Promise<StadiumsResponse> => {
    const response = await api.get('/mobile/stadiums', { params });
    return response.data;
  },

  getById: async (id: string): Promise<Stadium> => {
    const response = await api.get(`/mobile/stadiums/${id}`);
    return response.data;
  },

  update: async (id: string, data: Partial<Stadium>): Promise<Stadium> => {
    const response = await api.patch(`/mobile/stadiums/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/mobile/stadiums/${id}`);
  },
};
