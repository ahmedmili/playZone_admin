import api from './client';

export interface Reservation {
  id: string;
  user_id: string;
  stadium_id: string;
  team_id: string | null;
  start_datetime: string;
  end_datetime: string;
  total_price: number;
  status: string;
  payment_status: string;
  created_at: string;
  updated_at: string;
}

export interface ReservationsResponse {
  data: Reservation[];
  total: number;
  page: number;
  limit: number;
}

export const reservationsApi = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    user_id?: string;
    stadium_id?: string;
    status?: string;
    start_date?: string;
    end_date?: string;
    sort_by?: string;
    sort_order?: string;
  }): Promise<ReservationsResponse> => {
    const response = await api.get('/mobile/reservations', { params });
    return response.data;
  },

  getById: async (id: string): Promise<Reservation> => {
    const response = await api.get(`/mobile/reservations/${id}`);
    return response.data;
  },

  update: async (id: string, data: Partial<Reservation>): Promise<Reservation> => {
    const response = await api.patch(`/mobile/reservations/${id}`, data);
    return response.data;
  },

  cancel: async (id: string): Promise<void> => {
    await api.post(`/mobile/reservations/${id}/cancel`);
  },
};
