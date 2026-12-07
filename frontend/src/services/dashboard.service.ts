import { apiClient } from '../lib/axios';
import type { ApiSuccessResponse, FinanceSummary, TripSummaryItem } from '../types/api';

export const dashboardService = {
  async getFinanceSummary(month?: string): Promise<FinanceSummary> {
    const res = await apiClient.get<ApiSuccessResponse<FinanceSummary>>('/finance/summary', {
      params: month ? { month } : undefined,
    });
    return res.data.data;
  },

  async getRecentTrips(): Promise<TripSummaryItem[]> {
    const res = await apiClient.get<ApiSuccessResponse<TripSummaryItem[]>>('/trips');
    return res.data.data;
  },
};
