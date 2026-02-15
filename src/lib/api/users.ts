import api from './client';

export interface User {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  profile_picture_url: string | null;
  position: string | null;
  skill_level: string | null;
  date_of_birth: string | null;
  is_active: boolean;
  email_verified: boolean;
  phone_verified: boolean;
  roles: string[];
  created_at: string;
  updated_at: string;
}

export interface UsersResponse {
  data: User[];
  total: number;
  page: number;
  limit: number;
}

export interface UpdateUserDto {
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  position?: string;
  skill_level?: string;
  is_active?: boolean;
  roles?: string[];
}

export const usersApi = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    sort_by?: string;
    sort_order?: string;
  }): Promise<UsersResponse> => {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  getById: async (id: string): Promise<User> => {
    const response = await api.get(`/admin/users/${id}`);
    return response.data;
  },

  update: async (id: string, data: UpdateUserDto): Promise<User> => {
    const response = await api.patch(`/admin/users/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/admin/users/${id}`);
  },
};
