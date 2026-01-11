import { API_CONFIG, API_ENDPOINTS, ERROR_MESSAGES } from '../config/api';

class ApiService {
  // Función auxiliar para manejar refresh token
  private async handleTokenRefresh(): Promise<boolean> {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) {
      this.redirectToLogin();
      return false;
    }

    try {
      const refreshResponse = await this.refreshToken(refreshToken);
      if (refreshResponse.access_token) {
        localStorage.setItem('access_token', refreshResponse.access_token);
        localStorage.setItem('refresh_token', refreshResponse.refresh_token);
        return true;
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
    }

    this.redirectToLogin();
    return false;
  }

  private redirectToLogin() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    window.location.href = '/login';
  }

  private async refreshToken(refreshToken: string) {
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.AUTH_REFRESH}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: refreshToken })
    });

    if (!response.ok) {
      throw new Error('Token refresh failed');
    }

    return response.json();
  }

  private async request(endpoint: string, options: RequestInit = {}): Promise<any> {
    const token = localStorage.getItem('access_token');

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT);

    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
          ...options.headers,
        },
      });

      clearTimeout(timeoutId);

      // Handle 401 - Token expired
      if (response.status === 401) {
        const refreshed = await this.handleTokenRefresh();
        if (refreshed) {
          // Retry original request with new token
          return this.request(endpoint, options);
        }
        return; // redirectToLogin already called
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error: any) {
      clearTimeout(timeoutId);

      if (error.name === 'AbortError') {
        throw new Error(ERROR_MESSAGES.TIMEOUT_ERROR);
      }

      if (error.message.includes('Failed to fetch')) {
        throw new Error(ERROR_MESSAGES.NETWORK_ERROR);
      }

      throw error;
    }
  }

  async health() {
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.HEALTH}`);
    return response.json();
  }

  async get(endpoint: string) {
    return this.request(endpoint, { method: 'GET' });
  }

  async post(endpoint: string, data?: any) {
    return this.request(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put(endpoint: string, data?: any) {
    return this.request(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete(endpoint: string) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  async postFormData(endpoint: string, formData: FormData) {
    const token = localStorage.getItem('access_token');
    
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      
      // Configurar timeout
      xhr.timeout = API_CONFIG.TIMEOUT;
      
      // No configurar progreso - subida simple
      
      // Manejar respuesta
      xhr.addEventListener('load', async () => {
        if (xhr.status === 401) {
          // Token expired, try refresh usando la función auxiliar
          const refreshed = await this.handleTokenRefresh();
          if (refreshed) {
            // Retry with new token
            this.postFormData(endpoint, formData).then(resolve).catch(reject);
          } else {
            reject(new Error('Session expired'));
          }
          return;
        }
        
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const response = JSON.parse(xhr.responseText);
            resolve(response);
          } catch (parseError) {
            reject(new Error('Invalid response format'));
          }
        } else {
          try {
            const errorData = JSON.parse(xhr.responseText);
            reject(new Error(errorData.message || `HTTP error! status: ${xhr.status}`));
          } catch (parseError) {
            reject(new Error(`HTTP error! status: ${xhr.status}`));
          }
        }
      });
      
      // Manejar errores
      xhr.addEventListener('error', () => {
        reject(new Error(ERROR_MESSAGES.NETWORK_ERROR));
      });
      
      xhr.addEventListener('timeout', () => {
        reject(new Error(ERROR_MESSAGES.TIMEOUT_ERROR));
      });
      
      // Abrir y enviar request
      xhr.open('POST', `${API_CONFIG.BASE_URL}${endpoint}`);
      
      // Agregar headers
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }
      
      xhr.send(formData);
    });
  }
}

export const apiService = new ApiService();