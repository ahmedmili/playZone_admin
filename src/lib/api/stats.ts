import api from './client';

export interface DashboardStats {
  users: number;
  teams: number;
  matches: number;
  stadiums: number;
  reservations: number;
}

export const statsApi = {
  getDashboardStats: async (): Promise<DashboardStats> => {
    const response = await api.get('/admin/stats');
    return response.data;
  },
};
