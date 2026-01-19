import api from './client';

export interface Match {
  id: string;
  team1_id: string;
  team2_id: string | null;
  stadium_id: string | null;
  scheduled_datetime: string;
  status: string;
  score_team1: number | null;
  score_team2: number | null;
  created_at: string;
  updated_at: string;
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
