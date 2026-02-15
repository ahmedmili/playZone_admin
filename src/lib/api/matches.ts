import api from './client';

export interface Match {
  id: string;
  team1_id: string;
  team2_id: string | null;
  stadium_id: string | null;
  scheduled_datetime: string;
  status: string;
  team1_score: number;
  team2_score: number;
  created_at: string;
  updated_at: string;
  team1?: { name: string };
  team2?: { name: string } | null;
}

export interface MatchesResponse {
  data: Match[];
  total: number;
  page: number;
  limit: number;
}

export const matchesApi = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    team_id?: string;
    sort_by?: string;
    sort_order?: string;
  }): Promise<MatchesResponse> => {
    const response = await api.get('/mobile/matches', { params });
    return response.data;
  },

  getById: async (id: string): Promise<Match> => {
    const response = await api.get(`/mobile/matches/${id}`);
    return response.data;
  },

  update: async (id: string, data: Partial<Match>): Promise<Match> => {
    const response = await api.patch(`/mobile/matches/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/mobile/matches/${id}`);
  },
};
