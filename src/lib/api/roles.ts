import api from './client';

export interface Role {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
}

export const rolesApi = {
  getAll: async (): Promise<Role[]> => {
    const response = await api.get('/admin/roles');
    return response.data;
  },
};
