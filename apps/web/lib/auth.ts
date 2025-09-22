export interface User {
  id: string;
  email: string;
  name: string;
  isActive: boolean;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  businessType: string;
  status: string;
}

export interface AuthState {
  user: User | null;
  tenant: Tenant | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('accessToken');
};

export const setAuthToken = (token: string): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('accessToken', token);
};

export const clearAuthToken = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
};

export const isAuthenticated = (): boolean => {
  return getAuthToken() !== null;
};

export const redirectToLogin = (): void => {
  if (typeof window === 'undefined') return;
  window.location.href = '/auth';
};

export const redirectToTenant = (tenantSlug: string): void => {
  if (typeof window === 'undefined') return;
  window.location.href = `/t/${tenantSlug}/tenant/settings`;
};
