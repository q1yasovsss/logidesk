import { apiClient } from '../lib/axios';
import type {
  AccountStatus,
  ApiSuccessResponse,
  Broker,
  ForgotPasswordRequest,
  ForgotPasswordResponseData,
  LoginRequest,
  LoginResponseData,
  RegisterRequest,
  RegisterResponseData,
  ResetPasswordRequest,
  ResetPasswordResponseData,
} from '../types/api';

export const authService = {
  async register(payload: RegisterRequest): Promise<RegisterResponseData> {
    const res = await apiClient.post<ApiSuccessResponse<RegisterResponseData>>(
      '/auth/register',
      payload
    );
    return res.data.data;
  },

  async login(payload: LoginRequest): Promise<LoginResponseData> {
    const res = await apiClient.post<ApiSuccessResponse<LoginResponseData>>('/auth/login', payload);
    return res.data.data;
  },

  async logout(refreshToken: string | null): Promise<void> {
    await apiClient.post('/auth/logout', { refresh_token: refreshToken });
  },

  async getMe(): Promise<Broker> {
    const res = await apiClient.get<ApiSuccessResponse<Broker>>('/auth/me');
    return res.data.data;
  },

  async forgotPassword(payload: ForgotPasswordRequest): Promise<ForgotPasswordResponseData> {
    const res = await apiClient.post<ApiSuccessResponse<ForgotPasswordResponseData>>(
      '/auth/forgot-password',
      payload
    );
    return res.data.data;
  },

  async resetPassword(payload: ResetPasswordRequest): Promise<ResetPasswordResponseData> {
    const res = await apiClient.post<ApiSuccessResponse<ResetPasswordResponseData>>(
      '/auth/reset-password',
      payload
    );
    return res.data.data;
  },

  // Admin Pilot Control Endpoints
  async listBrokers(status?: AccountStatus | ''): Promise<Broker[]> {
    const res = await apiClient.get<ApiSuccessResponse<Broker[]>>('/admin/brokers', {
      params: status ? { status } : undefined,
    });
    return res.data.data;
  },

  async updateBrokerStatus(brokerId: string, status: AccountStatus): Promise<Broker> {
    const res = await apiClient.patch<ApiSuccessResponse<Broker>>(
      `/admin/brokers/${brokerId}/status`,
      { status }
    );
    return res.data.data;
  },
};
