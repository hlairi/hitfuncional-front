import { apiService } from './api';

export interface Content {
  id: number;
  title: string;
  description: string;
  thumbnail_url?: string;
  video_url?: string; // URL del video (S3/CloudFront o plataforma externa)
  video_id?: string; // ID del video (identificador personalizado)
  duration?: number; // Duration in seconds
  status?: string; // available, pending, uploading, error
  category_id: number;
  category_name: string;
  difficulty_level: string;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  user_progress?: {
    completed: boolean;
    progress_percentage: number;
    last_position_seconds?: number;
    last_watched?: string;
  };
  is_favorite?: boolean;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
}

export interface ContentSearchParams {
  q?: string;
  category_id?: number;
  difficulty_level?: string;
  is_featured?: boolean;
  skip?: number;
  limit?: number;
}

class ContentService {
  async getCategories(): Promise<Category[]> {
    return apiService.get('/api/content/categories');
  }

  async getFeaturedContent(limit: number = 10): Promise<Content[]> {
    return apiService.get(`/api/content/featured?limit=${limit}`);
  }

  async getAllContent(limit: number = 20): Promise<Content[]> {
    return apiService.get(`/api/content?limit=${limit}`);
  }

  async getContentByCategory(categoryId: number, limit: number = 20): Promise<Content[]> {
    return apiService.get(`/api/content/categories/${categoryId}/content?limit=${limit}`);
  }

  async getContentById(contentId: number): Promise<Content> {
    return apiService.get(`/api/content/${contentId}`);
  }

  async searchContent(query: string, limit: number = 20): Promise<Content[]> {
    return apiService.get(`/api/content/search?q=${encodeURIComponent(query)}&limit=${limit}`);
  }

  async getAllContent(params: ContentSearchParams = {}): Promise<Content[]> {
    const queryParams = new URLSearchParams();
    
    if (params.q) queryParams.append('q', params.q);
    if (params.category_id) queryParams.append('category_id', params.category_id.toString());
    if (params.difficulty_level) queryParams.append('difficulty_level', params.difficulty_level);
    if (params.is_featured !== undefined) queryParams.append('is_featured', params.is_featured.toString());
    if (params.skip) queryParams.append('skip', params.skip.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());

    const queryString = queryParams.toString();
    return apiService.get(`/api/content${queryString ? `?${queryString}` : ''}`);
  }

  async markAsWatched(contentId: number, progressPercentage: number = 100): Promise<void> {
    return apiService.post(`/api/content/${contentId}/progress`, {
      progress_percentage: progressPercentage,
      completed: progressPercentage >= 100
    });
  }

  async toggleFavorite(contentId: number): Promise<void> {
    return apiService.post(`/api/content/${contentId}/favorite`);
  }

  async getFavorites(): Promise<Content[]> {
    return apiService.get('/api/content/favorites');
  }

  async getRelatedContent(contentId: number, limit: number = 6): Promise<Content[]> {
    return apiService.get(`/api/content/${contentId}/related?limit=${limit}`);
  }

  // Admin methods
  async deleteContent(contentId: number): Promise<void> {
    return apiService.delete(`/api/admin/content/${contentId}`);
  }

  async updateContent(contentId: number, contentData: Partial<Content>): Promise<Content> {
    return apiService.put(`/api/admin/content/${contentId}`, contentData);
  }

  async createContent(contentData: Partial<Content>): Promise<Content> {
    return apiService.post('/api/admin/content', contentData);
  }

  async createContentWithFile(formData: FormData): Promise<Content> {
    return apiService.postFormData('/api/admin/content', formData);
  }

  async getContentStatus(contentId: number): Promise<{content_id: number, status: string, video_url: string}> {
    return apiService.get(`/api/admin/content/${contentId}/status`);
  }
}

export const contentService = new ContentService(); 