import { apiClient } from '../lib/axios';
import type {
  ApiSuccessResponse,
  Client,
  CreateClientRequest,
  CreateDriverRequest,
  Driver,
  DriverType,
  UpdateClientRequest,
  UpdateDriverRequest,
} from '../types/api';

export interface DriversQueryParams {
  type?: DriverType | '';
  search?: string;
}

export interface ClientsQueryParams {
  search?: string;
}

export const crmService = {
  // Drivers
  async getDrivers(params?: DriversQueryParams): Promise<Driver[]> {
    const res = await apiClient.get<ApiSuccessResponse<Driver[]>>('/drivers', { params });
    return res.data.data;
  },

  async createDriver(payload: CreateDriverRequest): Promise<Driver> {
    const res = await apiClient.post<ApiSuccessResponse<Driver>>('/drivers', payload);
    return res.data.data;
  },

  async updateDriver(id: string, payload: UpdateDriverRequest): Promise<Driver> {
    const res = await apiClient.patch<ApiSuccessResponse<Driver>>(`/drivers/${id}`, payload);
    return res.data.data;
  },

  async deleteDriver(id: string): Promise<void> {
    await apiClient.delete(`/drivers/${id}`);
  },

  // Clients (Cargo Owners — phone optional/nullable!)
  async getClients(params?: ClientsQueryParams): Promise<Client[]> {
    const res = await apiClient.get<ApiSuccessResponse<Client[]>>('/clients', { params });
    return res.data.data;
  },

  async createClient(payload: CreateClientRequest): Promise<Client> {
    const res = await apiClient.post<ApiSuccessResponse<Client>>('/clients', payload);
    return res.data.data;
  },

  async updateClient(id: string, payload: UpdateClientRequest): Promise<Client> {
    const res = await apiClient.patch<ApiSuccessResponse<Client>>(`/clients/${id}`, payload);
    return res.data.data;
  },

  async deleteClient(id: string): Promise<void> {
    await apiClient.delete(`/clients/${id}`);
  },
};
