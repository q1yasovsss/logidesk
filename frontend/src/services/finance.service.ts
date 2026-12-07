import { apiClient } from '../lib/axios';
import type {
  ApiSuccessResponse,
  CreatePaymentRequest,
  CurrencyCode,
  FinanceSummary,
  Payment,
  PaymentDirection,
} from '../types/api';

export interface PaymentsQueryParams {
  currency?: CurrencyCode | '';
  direction?: PaymentDirection | '';
  trip_id?: string;
  from?: string;
  to?: string;
}

export const financeService = {
  async getFinanceSummary(month?: string): Promise<FinanceSummary> {
    const res = await apiClient.get<ApiSuccessResponse<FinanceSummary>>('/finance/summary', {
      params: month ? { month } : undefined,
    });
    return res.data.data;
  },

  async getPayments(params?: PaymentsQueryParams): Promise<Payment[]> {
    const res = await apiClient.get<ApiSuccessResponse<Payment[]>>('/payments', { params });
    return res.data.data;
  },

  async createPayment(payload: CreatePaymentRequest): Promise<Payment> {
    const res = await apiClient.post<ApiSuccessResponse<Payment>>('/payments', payload);
    return res.data.data;
  },

  async deletePayment(id: string): Promise<void> {
    await apiClient.delete(`/payments/${id}`);
  },
};
