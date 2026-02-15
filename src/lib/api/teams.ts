import api from './client';

export interface Team {
  id: string;
  name: string;
  logo_url: string | null;
  sport_type: string;
  description: string | null;
  max_members: number;
  captain_id: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  member_count?: number;
}

export interface TeamsResponse {
  data: Team[];
  total: number;
  page: number;
  limit: number;
}

export const teamsApi = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    sport_type?: string;
    search?: string;
    sort_by?: string;
    sort_order?: string;
  }): Promise<TeamsResponse> => {
    const response = await api.get('/mobile/teams', { params });
    return response.data;
  },

  getById: async (id: string): Promise<Team> => {
    const response = await api.get(`/mobile/teams/${id}`);
    return response.data;
  },

  update: async (id: string, data: Partial<Team>): Promise<Team> => {
    const response = await api.patch(`/mobile/teams/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/mobile/teams/${id}`);
  },
};
