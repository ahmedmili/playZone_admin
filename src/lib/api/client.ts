import axios, { AxiosInstance, AxiosError } from 'axios';

// Next.js charge automatiquement les variables d'environnement depuis .env.local
// Les variables NEXT_PUBLIC_* sont accessibles côté client
// IMPORTANT: Redémarrer le serveur de développement après modification du .env.local
const API_URL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000';

// Log pour debug (uniquement en développement)
if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
  console.log('🔗 API URL:', API_URL);
  console.log('📝 NEXT_PUBLIC_API_URL:', process.env.NEXT_PUBLIC_API_URL);
  console.log('📝 NEXT_PUBLIC_API_BASE_URL:', process.env.NEXT_PUBLIC_API_BASE_URL);
}

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    // Ensure baseURL includes /api/v1 prefix
    const baseURL = API_URL.endsWith('/api/v1') 
      ? API_URL 
      : `${API_URL.replace(/\/$/, '')}/api/v1`;
    
    this.client = axios.create({
      baseURL: baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor - Add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = this.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor - Handle errors
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Unauthorized - clear token and redirect to login
          this.clearToken();
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('admin_token');
  }

  private clearToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_refresh_token');
    }
  }

  setToken(token: string, refreshToken?: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('admin_token', token);
      if (refreshToken) {
        localStorage.setItem('admin_refresh_token', refreshToken);
      }
    }
  }

  get instance(): AxiosInstance {
    return this.client;
  }
}

export const apiClient = new ApiClient();
export default apiClient.instance;
