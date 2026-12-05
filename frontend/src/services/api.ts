export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";


export interface Partner {
  id?: number;
  denomination: string;
  activite: string;
  ice?: string;
  if_number?: string;
  rc?: string;
  ville?: string;
  capital?: string;
  adresse?: string;
  statut?: string;
  tel?: string;
  tel2?: string;
  site_web?: string;
  mail?: string;
  is_active?: boolean;
}

export interface PartnerLog {
  id: number;
  partner_id: number;
  user_id?: number;
  action: string;
  details?: string;
  created_at: string;
}

export interface User {
  id?: number;
  full_name: string;
  email: string;
  role: string;
  phone?: string;
  bio?: string;
  avatar_url?: string;
  company_name?: string;
}

export interface Recommendation {
  id: number;
  partner_id: number;
  denomination: string;
  score: number;
  reason: string;
  activite: string;
  ville: string;
  ice?: string;
  rc?: string;
  mail?: string;
  tel?: string;
}

export interface AIStats {
  network: {
    total_partners: number;
    total_requests: number;
    total_users: number;
    sector_diversity: number;
  };
  ai_performance: {
    avg_latency: number;
    success_rate: number;
    total_calls: number;
  };
}

export interface AILog {
  id: number;
  endpoint: string;
  prompt_preview: string;
  response_preview: string;
  status: string;
  latency: number;
  created_at: string;
}

export interface AIConfiguration {
  engine_name: string;
  model_id: string;
  provider: string;
  endpoint_url: string;
  parameters: {
    temperature: number;
    max_new_tokens_assistant: number;
    max_new_tokens_recommend: number;
    top_p: number;
    do_sample: boolean;
  };
  filters: Array<{
    id: string;
    label: string;
    active: boolean;
  }>;
  status: string;
}

export interface SavedRecommendation {
  id: number;
  partner_id: number;
  reason: string;
  created_at: string;
  partner: Partner;
}

export interface Review {
  id: number;
  partner_id: number;
  reviewer_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface APIMessage {
  id: number;
  sender_id: number;
  receiver_id: number;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface Role {
  id: number;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: number;
  partner_name: string;
  partner_email: string;
  last_message: string;
  time: string;
  unread: number;
}

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    "Content-Type": "application/json",
    ...(token ? { "Authorization": `Bearer ${token}` } : {}),
  };
};

export const partnerService = {
  async getAll(): Promise<Partner[]> {
    const response = await fetch(`${API_URL}/partners/`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch partners");
    return response.json();
  },

  async getOne(id: number): Promise<Partner> {
    const response = await fetch(`${API_URL}/partners/${id}`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch partner");
    return response.json();
  },

  async create(partner: Partner): Promise<Partner> {
    const response = await fetch(`${API_URL}/partners/`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(partner),
    });
    if (!response.ok) throw new Error("Failed to create partner");
    return response.json();
  },

  async update(id: number, partner: Partial<Partner>): Promise<Partner> {
    const response = await fetch(`${API_URL}/partners/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(partner),
    });
    if (!response.ok) throw new Error("Failed to update partner");
    return response.json();
  },

  async delete(id: number): Promise<void> {
    const response = await fetch(`${API_URL}/partners/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to delete partner");
  },

  async importPartners(file: File): Promise<{ message: string }> {
    const formData = new FormData();
    formData.append('file', file);
    
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/partners/import`, {
      method: "POST",
      headers: {
        ...(token ? { "Authorization": `Bearer ${token}` } : {}),
      },
      body: formData,
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Failed to import partners");
    }
    return response.json();
  },

  async getLogs(id: number): Promise<PartnerLog[]> {
    const response = await fetch(`${API_URL}/partners/${id}/logs`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch logs");
    return response.json();
  }
};

export const userService = {
  async getProfile(): Promise<User> {
    const response = await fetch(`${API_URL}/user/profile`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch profile");
    return response.json();
  },

  async updateProfile(user: Partial<User>): Promise<User> {
    const response = await fetch(`${API_URL}/user/profile`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(user),
    });
    if (!response.ok) throw new Error("Failed to update profile");
    return response.json();
  },

  async getAllUsers(): Promise<User[]> {
    const response = await fetch(`${API_URL}/user/`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch all users");
    return response.json();
  },

  async createUser(user: Partial<User> & { password?: string }): Promise<User> {
    const response = await fetch(`${API_URL}/user/`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(user),
    });
    if (!response.ok) throw new Error("Failed to create user");
    return response.json();
  },

  async updateUser(id: number, user: Partial<User>): Promise<User> {
    const response = await fetch(`${API_URL}/user/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(user),
    });
    if (!response.ok) throw new Error("Failed to update user");
    return response.json();
  },

  async deleteUser(id: number): Promise<void> {
    const response = await fetch(`${API_URL}/user/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to delete user");
  }
};

export const authService = {
  async login(formData: FormData): Promise<{ access_token: string, user: User }> {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      body: formData,
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Login failed");
    }
    return response.json();
  },

  async loginGuest(): Promise<{ access_token: string, user: User }> {
    const response = await fetch(`${API_URL}/auth/login/guest`, {
      method: "POST",
    });
    if (!response.ok) throw new Error("Accès visiteur indisponible");
    return response.json();
  },

  async register(userData: Partial<User> & { password?: string }): Promise<{ access_token: string, user: User }> {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Échec de l'inscription");
    }
    return response.json();
  }
};

export const aiService = {
  async getRecommendations(query?: string): Promise<Recommendation[]> {
    const url = new URL(`${API_URL}/ai/recommend`);
    if (query) url.searchParams.append('query', query);
    
    const response = await fetch(url.toString(), {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Échec de l'analyse Mistral IA");
    return response.json();
  },

  async getAIConfig(): Promise<AIConfiguration> {
    const response = await fetch(`${API_URL}/ai/config`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Échec de la récupération des configurations IA");
    return response.json();
  },

  async getMonitoringStats(): Promise<AIStats> {
    const response = await fetch(`${API_URL}/ai/stats`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Échec de la récupération des statistiques");
    return response.json();
  },

  async getAILogs(): Promise<AILog[]> {
    const response = await fetch(`${API_URL}/ai/logs`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Échec de la récupération des logs");
    return response.json();
  },

  async saveRecommendation(partnerId: number, reason: string): Promise<{ status: string }> {
    const response = await fetch(`${API_URL}/ai/save`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ partner_id: partnerId, reason })
    });
    if (!response.ok) throw new Error("Échec de la sauvegarde");
    return response.json();
  },

  async ignorePartner(partnerId: number): Promise<{ status: string }> {
    const response = await fetch(`${API_URL}/ai/ignore/${partnerId}`, {
      method: 'POST',
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Échec de l'exclusion");
    return response.json();
  },

  async getRecommendationHistory(): Promise<SavedRecommendation[]> {
    const response = await fetch(`${API_URL}/ai/history`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Échec de la récupération de l'historique");
    return response.json();
  },

  async removeSavedRecommendation(id: number): Promise<{ status: string }> {
    const response = await fetch(`${API_URL}/ai/history/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Échec de la suppression");
    return response.json();
  }
};

export const reviewService = {
  async createReview(partnerId: number, rating: number, comment: string): Promise<Review> {
    const response = await fetch(`${API_URL}/reviews/`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ partner_id: partnerId, rating, comment })
    });
    if (!response.ok) throw new Error("Échec de l'envoi de l'avis");
    return response.json();
  },

  async getPartnerReviews(partnerId: number): Promise<{ avg: number; count: number; items: Review[] }> {
    const response = await fetch(`${API_URL}/reviews/${partnerId}`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Échec de la récupération des avis");
    return response.json();
  },

  async getMyReviews(): Promise<any[]> {
    const response = await fetch(`${API_URL}/reviews/user/mine`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Échec de la récupération de vos avis");
    return response.json();
  },

  async updateReview(reviewId: number, rating: number, comment: string): Promise<Review> {
    const response = await fetch(`${API_URL}/reviews/${reviewId}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ rating, comment })
    });
    if (!response.ok) throw new Error("Échec de la mise à jour de l'avis");
    return response.json();
  },

  async deleteReview(reviewId: number): Promise<void> {
    const response = await fetch(`${API_URL}/reviews/${reviewId}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Échec de la suppression de l'avis");
  }
};

export const messageService = {
  async getConversations(): Promise<Conversation[]> {
    const response = await fetch(`${API_URL}/messages/conversations`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Échec de la récupération des conversations");
    return response.json();
  },

  async getMessages(partnerId: number): Promise<APIMessage[]> {
    const response = await fetch(`${API_URL}/messages/?partner_id=${partnerId}`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Échec de la récupération des messages");
    return response.json();
  },

  async sendMessage(receiverId: number, content: string): Promise<APIMessage> {
    const response = await fetch(`${API_URL}/messages/`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ receiver_id: receiverId, content })
    });
    if (!response.ok) throw new Error("Échec de l'envoi du message");
    return response.json();
  },

  async deleteMessage(messageId: number): Promise<void> {
    const response = await fetch(`${API_URL}/messages/${messageId}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Échec de la suppression du message");
  }
};

export const roleService = {
  async getAll(): Promise<Role[]> {
    const response = await fetch(`${API_URL}/role/`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Échec de la récupération des rôles");
    return response.json();
  },

  async create(role: { name: string; description?: string }): Promise<Role> {
    const response = await fetch(`${API_URL}/role/`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(role)
    });
    if (!response.ok) throw new Error("Échec de la création du rôle");
    return response.json();
  },

  async update(id: number, role: { name?: string; description?: string }): Promise<Role> {
    const response = await fetch(`${API_URL}/role/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(role)
    });
    if (!response.ok) throw new Error("Échec de la modification du rôle");
    return response.json();
  },

  async delete(id: number): Promise<void> {
    const response = await fetch(`${API_URL}/role/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Échec de la suppression du rôle");
  }
};

// ============================================
// NEW ROUTES - Search Service
// ============================================
export interface SearchResult {
  type: string;
  id: number;
  title: string;
  subtitle: string;
  match_score: number;
}

export const searchService = {
  async globalSearch(q: string, type?: string): Promise<{ results: SearchResult[]; total: number }> {
    const params = new URLSearchParams({ q });
    if (type) params.append("type", type);
    const response = await fetch(`${API_URL}/search/?${params}`, { headers: getHeaders() });
    if (!response.ok) throw new Error("Échec de la recherche");
    return response.json();
  },

  async advancedPartnerSearch(filters: {
    denomination?: string;
    activite?: string;
    ville?: string;
    min_capital?: number;
    max_capital?: number;
  }): Promise<{ count: number; results: Partner[] }> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) params.append(key, String(value));
    });
    const response = await fetch(`${API_URL}/search/advanced/partners?${params}`, { headers: getHeaders() });
    if (!response.ok) throw new Error("Échec de la recherche avancée");
    return response.json();
  }
};

// ============================================
// Analytics Service
// ============================================
export interface DashboardStats {
  total_partners: number;
  total_users: number;
  total_collaborations: number;
  new_partners_this_month: number;
  new_users_this_month: number;
  top_cities: { name: string; count: number }[];
  top_activities: { name: string; count: number }[];
}

export const analyticsService = {
  async getDashboardStats(): Promise<DashboardStats> {
    const response = await fetch(`${API_URL}/analytics/dashboard`, { headers: getHeaders() });
    if (!response.ok) throw new Error("Échec du chargement des statistiques");
    return response.json();
  },

  async getGrowthStats(period: string = "monthly", months: number = 6): Promise<{ growth_data: any[] }> {
    const response = await fetch(`${API_URL}/analytics/growth?period=${period}&months=${months}`, { headers: getHeaders() });
    if (!response.ok) throw new Error("Échec du chargement des données de croissance");
    return response.json();
  },

  async getActivityStats(days: number = 30): Promise<any> {
    const response = await fetch(`${API_URL}/analytics/activity?days=${days}`, { headers: getHeaders() });
    if (!response.ok) throw new Error("Échec du chargement des statistiques d'activité");
    return response.json();
  }
};

// ============================================
// Export Service
// ============================================
export const exportService = {
  async exportPartnersCsv(filters?: { ville?: string; activite?: string }): Promise<Blob> {
    const params = new URLSearchParams();
    if (filters?.ville) params.append("ville", filters.ville);
    if (filters?.activite) params.append("activite", filters.activite);
    const response = await fetch(`${API_URL}/export/partners/csv?${params}`, { headers: getHeaders() });
    if (!response.ok) throw new Error("Échec de l'export");
    return response.blob();
  },

  async exportUsersCsv(role?: string): Promise<Blob> {
    const params = role ? `?role=${role}` : "";
    const response = await fetch(`${API_URL}/export/users/csv${params}`, { headers: getHeaders() });
    if (!response.ok) throw new Error("Échec de l'export");
    return response.blob();
  },

  async exportCollaborationsCsv(status?: string): Promise<Blob> {
    const params = status ? `?status=${status}` : "";
    const response = await fetch(`${API_URL}/export/collaborations/csv${params}`, { headers: getHeaders() });
    if (!response.ok) throw new Error("Échec de l'export");
    return response.blob();
  }
};

// ============================================
// Activity Service
// ============================================
export const activityService = {
  async getLogs(params?: {
    entity_type?: string;
    action?: string;
    user_id?: number;
    days?: number;
    limit?: number;
  }): Promise<{ count: number; logs: PartnerLog[] }> {
    const searchParams = new URLSearchParams();
    Object.entries(params || {}).forEach(([key, value]) => {
      if (value !== undefined) searchParams.append(key, String(value));
    });
    const response = await fetch(`${API_URL}/activity/logs?${searchParams}`, { headers: getHeaders() });
    if (!response.ok) throw new Error("Échec du chargement des logs");
    return response.json();
  },

  async getMyActivity(days: number = 30): Promise<{ user_id: number; count: number; logs: PartnerLog[] }> {
    const response = await fetch(`${API_URL}/activity/my-activity?days=${days}`, { headers: getHeaders() });
    if (!response.ok) throw new Error("Échec du chargement de l'activité");
    return response.json();
  },

  async getActivityStats(): Promise<any> {
    const response = await fetch(`${API_URL}/activity/stats`, { headers: getHeaders() });
    if (!response.ok) throw new Error("Échec du chargement des statistiques");
    return response.json();
  }
};

// ============================================
// Collaboration Service
// ============================================
export interface CollaborationRequest {
  id: number;
  sender_id: number;
  partner_id: number;
  partner_name: string;
  partner_activite: string;
  partner_ville: string;
  message?: string;
  status: "pending" | "negotiating" | "active" | "finished" | "refused" | "accepted";
  created_at: string;
}

export interface AcceptedPartner {
  collaboration_id: number;
  partner_id: number;
  partner_name: string;
  partner_activite: string;
  partner_ville: string;
  status: string;
  user_id: number | null;
  user_name: string | null;
  user_email: string | null;
  collaboration_created_at: string;
}

export const collaborationService = {
  async getAcceptedPartners(): Promise<{ partners: AcceptedPartner[]; count: number }> {
    const response = await fetch(`${API_URL}/collaborations/accepted-partners`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Échec du chargement des partenaires");
    return response.json();
  },

  async getMyRequests(): Promise<CollaborationRequest[]> {
    const response = await fetch(`${API_URL}/collaborations/mine`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Échec du chargement des demandes");
    return response.json();
  },

  async getReceivedRequests(): Promise<CollaborationRequest[]> {
    const response = await fetch(`${API_URL}/collaborations/received`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Échec du chargement des demandes reçues");
    return response.json();
  },

  async sendRequest(partner_id: number, message?: string): Promise<{ message: string; id: number }> {
    const response = await fetch(`${API_URL}/collaborations/`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ partner_id, message })
    });
    if (!response.ok) throw new Error("Échec de l'envoi de la demande");
    return response.json();
  },

  async updateStatus(request_id: number, status: string): Promise<{ message: string }> {
    const response = await fetch(`${API_URL}/collaborations/${request_id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status })
    });
    if (!response.ok) throw new Error("Échec de la mise à jour");
    return response.json();
  },

  async deleteRequest(request_id: number): Promise<{ message: string }> {
    const response = await fetch(`${API_URL}/collaborations/${request_id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Échec de la suppression");
    return response.json();
  }
};

// ============================================
// Favorites Service
// ============================================
export const favoritesService = {
  async getMyFavorites(): Promise<{ favorites: any[]; count: number }> {
    const response = await fetch(`${API_URL}/favorites/`, { headers: getHeaders() });
    if (!response.ok) throw new Error("Échec du chargement des favoris");
    return response.json();
  },

  async addFavorite(partner_id: number): Promise<{ message: string; partner_id: number }> {
    const response = await fetch(`${API_URL}/favorites/`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ partner_id })
    });
    if (!response.ok) throw new Error("Échec de l'ajout aux favoris");
    return response.json();
  },

  async removeFavorite(partner_id: number): Promise<{ message: string; partner_id: number }> {
    const response = await fetch(`${API_URL}/favorites/${partner_id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Échec de la suppression des favoris");
    return response.json();
  },

  async checkFavorite(partner_id: number): Promise<{ partner_id: number; is_favorite: boolean }> {
    const response = await fetch(`${API_URL}/favorites/check/${partner_id}`, { headers: getHeaders() });
    if (!response.ok) throw new Error("Échec de la vérification");
    return response.json();
  }
};
