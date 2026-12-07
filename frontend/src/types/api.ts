// ============================================================================
// LogiDesk v1.1 — Shared REST API Contract Types (docs/API_CONTRACT.md)
// ============================================================================

export type BrokerRole = 'BROKER' | 'ADMIN';
export type AccountStatus = 'PENDING_APPROVAL' | 'ACTIVE' | 'SUSPENDED';
export type OtpPurpose = 'PASSWORD_RESET' | 'PHONE_VERIFY';
export type DriverType = 'OWN' | 'EXTERNAL';
export type CurrencyCode = 'USD' | 'AZN';

export type TripStatus =
  | 'LOADING'
  | 'CUSTOMS'
  | 'IN_TRANSIT'
  | 'UNLOADING'
  | 'DELIVERED'
  | 'CANCELLED';

export type CmrStatus = 'PENDING' | 'RECEIVED';
export type TrackSchedule = 'NONE' | 'ONCE_DAILY' | 'TWICE_DAILY';
export type LocationSource = 'GPS' | 'FALLBACK_BUTTON' | 'MANUAL_BROKER';
export type FallbackStatus = 'CUSTOMS' | 'IN_TRANSIT' | 'UNLOADING' | 'PROBLEM';
export type PaymentDirection = 'INCOMING_CLIENT' | 'OUTGOING_DRIVER';
export type PaymentMethod = 'CASH' | 'TRANSFER';

export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'INVALID_OTP'
  | 'INVALID_CREDENTIALS'
  | 'TOKEN_EXPIRED'
  | 'INVALID_REFRESH_TOKEN'
  | 'ACCOUNT_PENDING_APPROVAL'
  | 'ACCOUNT_SUSPENDED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'PHONE_ALREADY_EXISTS'
  | 'LOCATION_TOKEN_EXPIRED'
  | 'RATE_LIMITED'
  | 'INTERNAL_ERROR';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorDetail {
  code: ApiErrorCode | string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorDetail;
}

// ----------------------------------------------------------------------------
// Auth & Admin Models
// ----------------------------------------------------------------------------

export interface Broker {
  id: string;
  full_name: string;
  company_name: string | null;
  phone: string;
  role: BrokerRole;
  status: AccountStatus;
  approved_at?: string | null;
  stamp_image_url?: string | null;
  created_at?: string;
}

export interface RegisterRequest {
  full_name: string;
  phone: string;
  password: string;
  company_name?: string;
}

export interface RegisterResponseData {
  status: AccountStatus;
  message: string;
}

export interface LoginRequest {
  phone: string;
  password: string;
  remember_me: boolean;
}

export interface LoginResponseData {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  broker: Broker;
}

export interface RefreshResponseData {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

export interface ForgotPasswordRequest {
  phone: string;
}

export interface ForgotPasswordResponseData {
  otp_sent: boolean;
  expires_in_sec: number;
  demo_otp_hint?: string; // Yalnız lokal mock rejimində test rahatlığı üçün
}

export interface ResetPasswordRequest {
  phone: string;
  otp_code: string;
  new_password: string;
}

export interface ResetPasswordResponseData {
  password_reset: boolean;
}

// ----------------------------------------------------------------------------
// CRM — Drivers, Documents & Clients
// ----------------------------------------------------------------------------

export interface Driver {
  id: string;
  full_name: string;
  phone: string;
  driver_type: DriverType;
  truck_plate: string;
  trailer_plate: string;
  truck_type: string;
  passport_no?: string | null;
  license_no?: string | null;
  notes?: string | null;
  docs_count: number;
  created_at: string;
}

export interface CreateDriverRequest {
  full_name: string;
  phone: string;
  driver_type: DriverType;
  truck_plate: string;
  trailer_plate: string;
  truck_type: string;
  passport_no?: string;
  license_no?: string;
  notes?: string;
}

export type UpdateDriverRequest = Partial<CreateDriverRequest>;

export interface DriverDocument {
  id: string;
  url: string;
  file_name: string;
  file_size_kb?: number;
  uploaded_at: string;
}

export interface Client {
  id: string;
  display_name: string;
  phone: string | null;
  notes: string | null;
  created_at: string;
}

export interface CreateClientRequest {
  display_name: string;
  phone?: string | null;
  notes?: string | null;
}

export type UpdateClientRequest = Partial<CreateClientRequest>;

// ----------------------------------------------------------------------------
// Trips, Locations & Finance Summary (Dashboard & Future Sprints Ready)
// ----------------------------------------------------------------------------

export interface TripLocation {
  id: string;
  source: LocationSource;
  latitude: number | null;
  longitude: number | null;
  location_label: string;
  fallback_status: FallbackStatus | null;
  is_problem: boolean;
  note: string | null;
  created_at: string;
}

export interface TripSummaryItem {
  id: string;
  trip_code: string;
  client_id: string;
  client_name: string;
  driver_id: string;
  driver_name: string;
  driver_type: DriverType;
  truck_plate: string;
  origin: string;
  destination: string;
  cargo_desc: string;
  weight_tons: number;
  client_price: number;
  client_currency: CurrencyCode;
  driver_price: number;
  driver_currency: CurrencyCode;
  net_margin: number | null;
  status: TripStatus;
  cmr_status: CmrStatus;
  track_schedule: TrackSchedule;
  payment_due_date: string;
  latest_location?: TripLocation | null;
  created_at: string;
}

export interface CurrencyBalanceSummary {
  total_receivable: number;
  total_payable: number;
  net_profit: number;
  overdue_receivable: number;
}

export interface FinanceSummary {
  period: string;
  balances: {
    USD: CurrencyBalanceSummary;
    AZN: CurrencyBalanceSummary;
  };
  pending_cmr_count: number;
  active_trips_count: number;
}
