import {
  AxiosError,
  AxiosHeaders,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import type {
  AccountStatus,
  Broker,
  Client,
  CreateClientRequest,
  CreateDriverRequest,
  Driver,
  FinanceSummary,
  TripSummaryItem,
  UpdateClientRequest,
  UpdateDriverRequest,
} from '../types/api';
import { normalizeAzPhone } from '../utils/formatters';

interface MockBrokerRecord extends Broker {
  password: string;
}

interface MockOtpRecord {
  phone: string;
  code: string;
  attempts: number;
  expires_at: number;
  is_used: boolean;
  created_at: number;
}

interface MockDatabase {
  brokers: MockBrokerRecord[];
  refreshTokens: Record<string, { brokerId: string; revoked: boolean; expiresAt: number }>;
  accessTokens: Record<string, { brokerId: string; expiresAt: number }>;
  otps: MockOtpRecord[];
  drivers: Record<string, Driver[]>; // keyed by broker_id (multi-tenant isolation!)
  clients: Record<string, Client[]>; // keyed by broker_id
  trips: Record<string, TripSummaryItem[]>; // keyed by broker_id
}

const DB_KEY = 'logidesk_mock_db_v1_1';

function createInitialDb(): MockDatabase {
  const adminId = 'brk_admin_01';
  const demoBrokerId = 'brk_pilot_01';

  const seedDrivers: Driver[] = [
    {
      id: 'drv_01',
      full_name: 'Xəyal Hüseynov',
      phone: '+994503334455',
      driver_type: 'EXTERNAL',
      truck_plate: '99-JX-450',
      trailer_plate: '99-ZA-120',
      truck_type: 'Refrijerator (20t)',
      passport_no: 'AA1849201',
      license_no: 'AZ984120',
      notes: 'Bakı – Moskva xəttində daimi işləyir, sənədləri qaydasındadır.',
      docs_count: 4,
      created_at: '2026-12-01T09:00:00Z',
    },
    {
      id: 'drv_02',
      full_name: 'Vüsal Quliyev',
      phone: '+994557718899',
      driver_type: 'OWN',
      truck_plate: '90-TT-808',
      trailer_plate: '90-ZB-808',
      truck_type: 'Tentli TIR (22t)',
      passport_no: 'AA2093412',
      license_no: 'AZ512390',
      notes: 'Şirkətin öz maşınıdır (Wialon GPS qoşuludur).',
      docs_count: 5,
      created_at: '2026-12-02T11:20:00Z',
    },
    {
      id: 'drv_03',
      full_name: 'Namiq Əsədov',
      phone: '+994704125566',
      driver_type: 'EXTERNAL',
      truck_plate: '77-KM-310',
      trailer_plate: '77-ZC-115',
      truck_type: 'Refrijerator (21t)',
      passport_no: 'AA1550982',
      license_no: 'AZ701244',
      notes: 'Türkiyə (İstanbul / Mersin) istiqaməti üzrə təcrübəlidir.',
      docs_count: 3,
      created_at: '2026-12-04T14:15:00Z',
    },
  ];

  const seedClients: Client[] = [
    {
      id: 'cli_01',
      display_name: 'Xaçmaz Alma — Rəşad',
      phone: null, // Müştəri məxfiliyi qaydası: nömrə məcburi deyil!
      notes: 'Boşaltmadan 2 gün sonra USD nağd ödəyir. Etibarlı müştəri.',
      created_at: '2026-12-01T10:00:00Z',
    },
    {
      id: 'cli_02',
      display_name: 'Göyçay Nar İxracat — Kamran',
      phone: '+994502109988',
      notes: 'Moskva Food City təhvili. Möhürlü CMR gələn kimi köçürmə edir.',
      created_at: '2026-12-03T12:30:00Z',
    },
    {
      id: 'cli_03',
      display_name: 'Abşeron Tikinti Materialları MMC',
      phone: null,
      notes: 'Daxili və Gürcüstan reysləri — AZN ilə rəsmi köçürmə.',
      created_at: '2026-12-05T08:45:00Z',
    },
  ];

  const seedTrips: TripSummaryItem[] = [
    {
      id: 'trp_101',
      trip_code: 'LD-2026-0101',
      client_id: 'cli_01',
      client_name: 'Xaçmaz Alma — Rəşad',
      driver_id: 'drv_01',
      driver_name: 'Xəyal Hüseynov',
      driver_type: 'EXTERNAL',
      truck_plate: '99-JX-450',
      origin: 'Xaçmaz, Azərbaycan',
      destination: 'Moskva, Rusiya',
      cargo_desc: 'Təzə alma (Ref +4°C)',
      weight_tons: 20.5,
      client_price: 3400,
      client_currency: 'USD',
      driver_price: 3000,
      driver_currency: 'USD',
      net_margin: 400,
      status: 'IN_TRANSIT',
      cmr_status: 'PENDING',
      track_schedule: 'TWICE_DAILY',
      payment_due_date: '2026-12-15',
      latest_location: {
        id: 'loc_01',
        source: 'GPS',
        latitude: 51.6608,
        longitude: 39.2003,
        location_label: 'Voronej ətrafı, M-4 yolu',
        fallback_status: null,
        is_problem: false,
        note: null,
        created_at: '2026-12-07T06:14:00Z',
      },
      created_at: '2026-12-05T08:00:00Z',
    },
    {
      id: 'trp_102',
      trip_code: 'LD-2026-0102',
      client_id: 'cli_02',
      client_name: 'Göyçay Nar İxracat — Kamran',
      driver_id: 'drv_03',
      driver_name: 'Namiq Əsədov',
      driver_type: 'EXTERNAL',
      truck_plate: '77-KM-310',
      origin: 'Göyçay, Azərbaycan',
      destination: 'Sankt-Peterburq, Rusiya',
      cargo_desc: 'Seçmə nar (Ref +5°C)',
      weight_tons: 19.8,
      client_price: 4100,
      client_currency: 'USD',
      driver_price: 3650,
      driver_currency: 'USD',
      net_margin: 450,
      status: 'CUSTOMS',
      cmr_status: 'PENDING',
      track_schedule: 'ONCE_DAILY',
      payment_due_date: '2026-12-18',
      latest_location: {
        id: 'loc_02',
        source: 'FALLBACK_BUTTON',
        latitude: null,
        longitude: null,
        location_label: 'Gömrükdəyəm',
        fallback_status: 'CUSTOMS',
        is_problem: false,
        note: 'Samur sərhəd keçid məntəqəsində növbə',
        created_at: '2026-12-07T07:30:00Z',
      },
      created_at: '2026-12-06T09:15:00Z',
    },
    {
      id: 'trp_103',
      trip_code: 'LD-2026-0103',
      client_id: 'cli_03',
      client_name: 'Abşeron Tikinti Materialları MMC',
      driver_id: 'drv_02',
      driver_name: 'Vüsal Quliyev',
      driver_type: 'OWN',
      truck_plate: '90-TT-808',
      origin: 'Bakı, Azərbaycan',
      destination: 'Tbilisi, Gürcüstan',
      cargo_desc: 'Quru inşaat qarışıqları (Palet)',
      weight_tons: 22,
      client_price: 2400,
      client_currency: 'AZN',
      driver_price: 1750,
      driver_currency: 'AZN',
      net_margin: 650,
      status: 'DELIVERED',
      cmr_status: 'RECEIVED',
      track_schedule: 'NONE',
      payment_due_date: '2026-12-05',
      latest_location: null,
      created_at: '2026-12-02T07:40:00Z',
    },
  ];

  return {
    brokers: [
      {
        id: adminId,
        full_name: 'Məhəmməd Qiyasov',
        company_name: 'LogiDesk Pilot Admin',
        phone: '+994501112233',
        password: 'Admin2026!',
        role: 'ADMIN',
        status: 'ACTIVE',
        approved_at: '2026-12-01T08:00:00Z',
        stamp_image_url: null,
        created_at: '2026-12-01T08:00:00Z',
      },
      {
        id: demoBrokerId,
        full_name: 'Rəşad Məmmədov',
        company_name: 'Rəşad Trans Logistika',
        phone: '+994501234567',
        password: 'Makler2026!',
        role: 'BROKER',
        status: 'ACTIVE',
        approved_at: '2026-12-02T10:00:00Z',
        stamp_image_url: null,
        created_at: '2026-12-02T09:30:00Z',
      },
      {
        id: 'brk_pending_01',
        full_name: 'Elvin Əliyev',
        company_name: 'Qafqaz TIR Karqo',
        phone: '+994552223344',
        password: 'Pilot2026!',
        role: 'BROKER',
        status: 'PENDING_APPROVAL',
        approved_at: null,
        stamp_image_url: null,
        created_at: '2026-12-07T07:45:00Z',
      },
      {
        id: 'brk_pending_02',
        full_name: 'Orxan Həsənov',
        company_name: null,
        phone: '+994708889900',
        password: 'Pilot2026!',
        role: 'BROKER',
        status: 'PENDING_APPROVAL',
        approved_at: null,
        stamp_image_url: null,
        created_at: '2026-12-07T08:20:00Z',
      },
    ],
    refreshTokens: {},
    accessTokens: {},
    otps: [],
    drivers: {
      [adminId]: seedDrivers,
      [demoBrokerId]: seedDrivers.map((d) => ({ ...d })),
    },
    clients: {
      [adminId]: seedClients,
      [demoBrokerId]: seedClients.map((c) => ({ ...c })),
    },
    trips: {
      [adminId]: seedTrips,
      [demoBrokerId]: seedTrips.map((t) => ({ ...t })),
    },
  };
}

function loadDb(): MockDatabase {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) {
      const initial = createInitialDb();
      localStorage.setItem(DB_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as MockDatabase;
  } catch {
    const initial = createInitialDb();
    localStorage.setItem(DB_KEY, JSON.stringify(initial));
    return initial;
  }
}

function saveDb(db: MockDatabase): void {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function sanitizeBroker(record: MockBrokerRecord): Broker {
  const { password: _removed, ...broker } = record;
  void _removed;
  return broker;
}

function randomId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function ok<T>(
  config: InternalAxiosRequestConfig,
  data: T,
  status = 200,
  meta?: { page: number; limit: number; total: number }
): AxiosResponse {
  return {
    data: meta ? { success: true, data, meta } : { success: true, data },
    status,
    statusText: status === 201 ? 'Created' : 'OK',
    headers: new AxiosHeaders({ 'content-type': 'application/json' }),
    config,
  };
}

function fail(
  config: InternalAxiosRequestConfig,
  status: number,
  code: string,
  message: string
): never {
  const response: AxiosResponse = {
    data: {
      success: false,
      error: { code, message },
    },
    status,
    statusText: code,
    headers: new AxiosHeaders({ 'content-type': 'application/json' }),
    config,
  };
  throw new AxiosError(message, code, config, null, response);
}

function parseBody<T>(config: InternalAxiosRequestConfig): T {
  if (!config.data) return {} as T;
  if (typeof config.data === 'string') {
    try {
      return JSON.parse(config.data) as T;
    } catch {
      return {} as T;
    }
  }
  return config.data as T;
}

function getAuthenticatedBroker(
  db: MockDatabase,
  config: InternalAxiosRequestConfig
): MockBrokerRecord {
  const authHeader =
    config.headers?.get?.('Authorization') ??
    (config.headers as Record<string, string | undefined>)?.Authorization ??
    (config.headers as Record<string, string | undefined>)?.authorization;

  if (!authHeader || typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    fail(config, 401, 'TOKEN_EXPIRED', 'Giriş sessiyası tapılmadı.');
  }

  const token = authHeader.replace('Bearer ', '').trim();
  const tokenMeta = db.accessTokens[token];

  if (!tokenMeta || Date.now() > tokenMeta.expiresAt) {
    fail(config, 401, 'TOKEN_EXPIRED', 'Access token müddəti bitib.');
  }

  const broker = db.brokers.find((b) => b.id === tokenMeta.brokerId);
  if (!broker) {
    fail(config, 401, 'INVALID_CREDENTIALS', 'Hesab tapılmadı.');
  }

  if (broker.status === 'PENDING_APPROVAL') {
    fail(config, 403, 'ACCOUNT_PENDING_APPROVAL', 'Hesabınız hələ admin tərəfindən təsdiqlənməyib.');
  }

  if (broker.status === 'SUSPENDED') {
    fail(config, 403, 'ACCOUNT_SUSPENDED', 'Hesabınız müvəqqəti dayandırılıb.');
  }

  return broker;
}

export async function mockApiAdapter(config: InternalAxiosRequestConfig): Promise<AxiosResponse> {
  // Slight realistic latency for crisp loading transitions
  await new Promise((resolve) => setTimeout(resolve, 180));

  const db = loadDb();
  const method = (config.method || 'get').toUpperCase();

  // Normalize path relative to /api/v1
  const rawUrl = config.url || '';
  const fullUrl = new URL(rawUrl, 'http://localhost:5000/api/v1');
  const path = fullUrl.pathname.replace(/^\/api\/v1/, '') || '/';
  const searchParams = fullUrl.searchParams;
  if (config.params && typeof config.params === 'object') {
    Object.entries(config.params as Record<string, unknown>).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        searchParams.set(k, String(v));
      }
    });
  }

  // --------------------------------------------------------------------------
  // 1. AUTH ENDPOINTS
  // --------------------------------------------------------------------------

  if (method === 'POST' && path === '/auth/register') {
    const body = parseBody<{
      full_name?: string;
      phone?: string;
      password?: string;
      company_name?: string;
    }>(config);

    const phone = normalizeAzPhone(body.phone || '');
    if (!body.full_name?.trim() || !/^\+994\d{9}$/.test(phone) || !body.password || body.password.length < 6) {
      fail(config, 400, 'VALIDATION_ERROR', 'Ad, düzgün +994 nömrə və ən azı 6 simvollu şifrə daxil edin.');
    }

    if (db.brokers.some((b) => b.phone === phone)) {
      fail(config, 409, 'PHONE_ALREADY_EXISTS', 'Bu telefon nömrəsi ilə artıq müraciət və ya hesab mövcuddur.');
    }

    const newBroker: MockBrokerRecord = {
      id: randomId('brk'),
      full_name: body.full_name.trim(),
      company_name: body.company_name?.trim() || null,
      phone,
      password: body.password,
      role: 'BROKER',
      status: 'PENDING_APPROVAL',
      approved_at: null,
      stamp_image_url: null,
      created_at: new Date().toISOString(),
    };

    db.brokers.unshift(newBroker);
    db.drivers[newBroker.id] = [];
    db.clients[newBroker.id] = [];
    db.trips[newBroker.id] = [];
    saveDb(db);

    return ok(
      config,
      {
        status: 'PENDING_APPROVAL' as AccountStatus,
        message:
          'Müraciətiniz qəbul edildi, hesabınız təsdiqləndikdən sonra WhatsApp-la məlumat veriləcək.',
      },
      201
    );
  }

  if (method === 'POST' && path === '/auth/login') {
    const body = parseBody<{ phone?: string; password?: string; remember_me?: boolean }>(config);
    const phone = normalizeAzPhone(body.phone || '');
    const broker = db.brokers.find((b) => b.phone === phone);

    if (!broker || broker.password !== body.password) {
      fail(config, 401, 'INVALID_CREDENTIALS', 'Telefon nömrəsi və ya şifrə yanlışdır.');
    }

    if (broker.status === 'PENDING_APPROVAL') {
      fail(
        config,
        403,
        'ACCOUNT_PENDING_APPROVAL',
        'Hesabınız hələ admin tərəfindən təsdiqlənməyib.'
      );
    }

    if (broker.status === 'SUSPENDED') {
      fail(
        config,
        403,
        'ACCOUNT_SUSPENDED',
        'Hesabınız dayandırılıb. Zəhmət olmasa sistem rəhbəri ilə əlaqə saxlayın.'
      );
    }

    const accessToken = randomId('at_jwt');
    const refreshToken = randomId('rt_30d');
    const now = Date.now();

    db.accessTokens[accessToken] = {
      brokerId: broker.id,
      expiresAt: now + 30 * 60 * 1000, // 30 minutes
    };
    db.refreshTokens[refreshToken] = {
      brokerId: broker.id,
      revoked: false,
      expiresAt: now + 30 * 24 * 60 * 60 * 1000, // 30 days
    };
    saveDb(db);

    return ok(config, {
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: 1800,
      broker: sanitizeBroker(broker),
    });
  }

  if (method === 'POST' && path === '/auth/refresh') {
    const body = parseBody<{ refresh_token?: string }>(config);
    const oldToken = body.refresh_token || '';
    const record = db.refreshTokens[oldToken];

    if (!record || record.revoked || Date.now() > record.expiresAt) {
      fail(config, 401, 'INVALID_REFRESH_TOKEN', '30 günlük sessiya vaxtı bitib. Yenidən daxil olun.');
    }

    const broker = db.brokers.find((b) => b.id === record.brokerId);
    if (!broker || broker.status !== 'ACTIVE') {
      fail(config, 403, 'ACCOUNT_SUSPENDED', 'Hesab aktiv deyil.');
    }

    // Token Rotation: invalidate old refresh token and issue new pair
    record.revoked = true;
    const newAccessToken = randomId('at_jwt');
    const newRefreshToken = randomId('rt_30d');
    const now = Date.now();

    db.accessTokens[newAccessToken] = {
      brokerId: broker.id,
      expiresAt: now + 30 * 60 * 1000,
    };
    db.refreshTokens[newRefreshToken] = {
      brokerId: broker.id,
      revoked: false,
      expiresAt: now + 30 * 24 * 60 * 60 * 1000,
    };
    saveDb(db);

    return ok(config, {
      access_token: newAccessToken,
      refresh_token: newRefreshToken,
      expires_in: 1800,
    });
  }

  if (method === 'POST' && path === '/auth/logout') {
    const body = parseBody<{ refresh_token?: string }>(config);
    if (body.refresh_token && db.refreshTokens[body.refresh_token]) {
      db.refreshTokens[body.refresh_token].revoked = true;
      saveDb(db);
    }
    return ok(config, { logged_out: true });
  }

  if (method === 'POST' && path === '/auth/forgot-password') {
    const body = parseBody<{ phone?: string }>(config);
    const phone = normalizeAzPhone(body.phone || '');

    if (!/^\+994\d{9}$/.test(phone)) {
      fail(config, 400, 'VALIDATION_ERROR', 'Düzgün +994 telefon nömrəsi daxil edin.');
    }

    // Rate limit: max 3 OTP requests in 15 minutes
    const fifteenMinAgo = Date.now() - 15 * 60 * 1000;
    const recentCount = db.otps.filter(
      (o) => o.phone === phone && o.created_at >= fifteenMinAgo
    ).length;
    if (recentCount >= 3) {
      fail(
        config,
        429,
        'RATE_LIMITED',
        '15 dəqiqə ərzində maksimum 3 OTP kodu göndərilə bilər. Bir qədər sonra yenidən cəhd edin.'
      );
    }

    const broker = db.brokers.find((b) => b.phone === phone && b.status === 'ACTIVE');
    if (!broker) {
      fail(
        config,
        404,
        'NOT_FOUND',
        'Bu nömrə ilə təsdiqlənmiş aktiv makler hesabı tapılmadı.'
      );
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    db.otps.push({
      phone,
      code,
      attempts: 0,
      expires_at: Date.now() + 5 * 60 * 1000,
      is_used: false,
      created_at: Date.now(),
    });
    saveDb(db);

    return ok(config, {
      otp_sent: true,
      expires_in_sec: 300,
      demo_otp_hint: code,
    });
  }

  if (method === 'POST' && path === '/auth/reset-password') {
    const body = parseBody<{ phone?: string; otp_code?: string; new_password?: string }>(config);
    const phone = normalizeAzPhone(body.phone || '');

    if (!body.new_password || body.new_password.length < 6) {
      fail(config, 400, 'VALIDATION_ERROR', 'Yeni şifrə ən azı 6 simvoldan ibarət olmalıdır.');
    }

    const latestOtp = [...db.otps]
      .reverse()
      .find((o) => o.phone === phone && !o.is_used);

    if (!latestOtp || Date.now() > latestOtp.expires_at || latestOtp.attempts >= 5) {
      fail(config, 400, 'INVALID_OTP', 'OTP kodunun vaxtı bitib və ya bloklanıb. Yeni kod istəyin.');
    }

    if (latestOtp.code !== (body.otp_code || '').trim()) {
      latestOtp.attempts += 1;
      saveDb(db);
      fail(
        config,
        400,
        'INVALID_OTP',
        `Təsdiq kodu yanlışdır (qalan cəhd: ${Math.max(0, 5 - latestOtp.attempts)}).`
      );
    }

    const broker = db.brokers.find((b) => b.phone === phone && b.status === 'ACTIVE');
    if (!broker) {
      fail(config, 404, 'NOT_FOUND', 'Aktiv makler hesabı tapılmadı.');
    }

    latestOtp.is_used = true;
    broker.password = body.new_password;

    // Revoke all previous active refresh tokens for security (Section 3.5)
    Object.values(db.refreshTokens).forEach((rt) => {
      if (rt.brokerId === broker.id) {
        rt.revoked = true;
      }
    });
    saveDb(db);

    return ok(config, { password_reset: true });
  }

  if (method === 'GET' && path === '/auth/me') {
    const broker = getAuthenticatedBroker(db, config);
    return ok(config, sanitizeBroker(broker));
  }

  // --------------------------------------------------------------------------
  // 2. ADMIN PILOT APPROVAL ENDPOINTS (ADMIN role only)
  // --------------------------------------------------------------------------

  if (method === 'GET' && path === '/admin/brokers') {
    const admin = getAuthenticatedBroker(db, config);
    if (admin.role !== 'ADMIN') {
      fail(config, 403, 'FORBIDDEN', 'Bu bölməyə yalnız Admin giriş edə bilər.');
    }

    const statusFilter = searchParams.get('status');
    const list = db.brokers
      .filter((b) => (!statusFilter ? true : b.status === statusFilter))
      .map(sanitizeBroker);

    return ok(config, list);
  }

  const adminStatusMatch = path.match(/^\/admin\/brokers\/([^/]+)\/status$/);
  if (method === 'PATCH' && adminStatusMatch) {
    const admin = getAuthenticatedBroker(db, config);
    if (admin.role !== 'ADMIN') {
      fail(config, 403, 'FORBIDDEN', 'Bu əməliyyat yalnız Admin üçün açıqdır.');
    }

    const targetId = adminStatusMatch[1];
    const body = parseBody<{ status?: AccountStatus }>(config);
    if (!body.status || !['ACTIVE', 'SUSPENDED', 'PENDING_APPROVAL'].includes(body.status)) {
      fail(config, 400, 'VALIDATION_ERROR', 'Yanlış hesab statusu göndərildi.');
    }

    const target = db.brokers.find((b) => b.id === targetId);
    if (!target) {
      fail(config, 404, 'NOT_FOUND', 'Makler hesabı tapılmadı.');
    }

    if (target.id === admin.id && body.status !== 'ACTIVE') {
      fail(config, 400, 'VALIDATION_ERROR', 'Öz Admin hesabınızı dayandıra bilməzsiniz.');
    }

    target.status = body.status;
    if (body.status === 'ACTIVE' && !target.approved_at) {
      target.approved_at = new Date().toISOString();
    }
    saveDb(db);

    return ok(config, sanitizeBroker(target));
  }

  // --------------------------------------------------------------------------
  // 3. CRM — DRIVERS ENDPOINTS (Multi-tenant isolated by broker.id)
  // --------------------------------------------------------------------------

  if (method === 'GET' && path === '/drivers') {
    const broker = getAuthenticatedBroker(db, config);
    const typeFilter = searchParams.get('type');
    const search = (searchParams.get('search') || '').toLowerCase().trim();

    let list = [...(db.drivers[broker.id] || [])];
    if (typeFilter === 'OWN' || typeFilter === 'EXTERNAL') {
      list = list.filter((d) => d.driver_type === typeFilter);
    }
    if (search) {
      list = list.filter(
        (d) =>
          d.full_name.toLowerCase().includes(search) ||
          d.truck_plate.toLowerCase().includes(search) ||
          d.trailer_plate.toLowerCase().includes(search) ||
          d.phone.toLowerCase().includes(search)
      );
    }

    return ok(config, list, 200, { page: 1, limit: 50, total: list.length });
  }

  if (method === 'POST' && path === '/drivers') {
    const broker = getAuthenticatedBroker(db, config);
    const body = parseBody<CreateDriverRequest>(config);
    const phone = normalizeAzPhone(body.phone || '');

    if (!body.full_name?.trim() || !phone || !body.truck_plate?.trim()) {
      fail(config, 400, 'VALIDATION_ERROR', 'Sürücünün adı, telefon nömrəsi və maşın nömrəsi məcburidir.');
    }

    const newDriver: Driver = {
      id: randomId('drv'),
      full_name: body.full_name.trim(),
      phone,
      driver_type: body.driver_type === 'OWN' ? 'OWN' : 'EXTERNAL',
      truck_plate: body.truck_plate.trim().toUpperCase(),
      trailer_plate: body.trailer_plate?.trim().toUpperCase() || '—',
      truck_type: body.truck_type?.trim() || 'Refrijerator (20t)',
      passport_no: body.passport_no?.trim() || null,
      license_no: body.license_no?.trim() || null,
      notes: body.notes?.trim() || null,
      docs_count: 0,
      created_at: new Date().toISOString(),
    };

    db.drivers[broker.id] = [newDriver, ...(db.drivers[broker.id] || [])];
    saveDb(db);
    return ok(config, newDriver, 201);
  }

  const driverIdMatch = path.match(/^\/drivers\/([^/]+)$/);
  if (driverIdMatch) {
    const broker = getAuthenticatedBroker(db, config);
    const driverId = driverIdMatch[1];
    const list = db.drivers[broker.id] || [];
    const index = list.findIndex((d) => d.id === driverId);

    if (index === -1) {
      fail(config, 404, 'NOT_FOUND', 'Sürücü tapılmadı.');
    }

    if (method === 'PATCH') {
      const body = parseBody<UpdateDriverRequest>(config);
      const existing = list[index];
      const updated: Driver = {
        ...existing,
        ...(body.full_name !== undefined ? { full_name: body.full_name.trim() } : {}),
        ...(body.phone !== undefined ? { phone: normalizeAzPhone(body.phone) } : {}),
        ...(body.driver_type !== undefined ? { driver_type: body.driver_type } : {}),
        ...(body.truck_plate !== undefined
          ? { truck_plate: body.truck_plate.trim().toUpperCase() }
          : {}),
        ...(body.trailer_plate !== undefined
          ? { trailer_plate: body.trailer_plate.trim().toUpperCase() }
          : {}),
        ...(body.truck_type !== undefined ? { truck_type: body.truck_type.trim() } : {}),
        ...(body.passport_no !== undefined ? { passport_no: body.passport_no?.trim() || null } : {}),
        ...(body.license_no !== undefined ? { license_no: body.license_no?.trim() || null } : {}),
        ...(body.notes !== undefined ? { notes: body.notes?.trim() || null } : {}),
      };
      list[index] = updated;
      db.drivers[broker.id] = list;
      saveDb(db);
      return ok(config, updated);
    }

    if (method === 'DELETE') {
      list.splice(index, 1);
      db.drivers[broker.id] = list;
      saveDb(db);
      return ok(config, { deleted: true });
    }
  }

  // --------------------------------------------------------------------------
  // 4. CRM — CLIENTS ENDPOINTS (Phone nullable for client privacy!)
  // --------------------------------------------------------------------------

  if (method === 'GET' && path === '/clients') {
    const broker = getAuthenticatedBroker(db, config);
    const search = (searchParams.get('search') || '').toLowerCase().trim();

    let list = [...(db.clients[broker.id] || [])];
    if (search) {
      list = list.filter(
        (c) =>
          c.display_name.toLowerCase().includes(search) ||
          (c.phone && c.phone.toLowerCase().includes(search)) ||
          (c.notes && c.notes.toLowerCase().includes(search))
      );
    }

    return ok(config, list, 200, { page: 1, limit: 50, total: list.length });
  }

  if (method === 'POST' && path === '/clients') {
    const broker = getAuthenticatedBroker(db, config);
    const body = parseBody<CreateClientRequest>(config);

    if (!body.display_name?.trim()) {
      fail(config, 400, 'VALIDATION_ERROR', 'Yük yiyəsinin tanınma adı məcburidir.');
    }

    const rawPhone = body.phone?.trim() || '';
    const normalizedPhone = rawPhone && rawPhone !== '+994' ? normalizeAzPhone(rawPhone) : null;

    const newClient: Client = {
      id: randomId('cli'),
      display_name: body.display_name.trim(),
      phone: normalizedPhone && normalizedPhone.length > 4 ? normalizedPhone : null,
      notes: body.notes?.trim() || null,
      created_at: new Date().toISOString(),
    };

    db.clients[broker.id] = [newClient, ...(db.clients[broker.id] || [])];
    saveDb(db);
    return ok(config, newClient, 201);
  }

  const clientIdMatch = path.match(/^\/clients\/([^/]+)$/);
  if (clientIdMatch) {
    const broker = getAuthenticatedBroker(db, config);
    const clientId = clientIdMatch[1];
    const list = db.clients[broker.id] || [];
    const index = list.findIndex((c) => c.id === clientId);

    if (index === -1) {
      fail(config, 404, 'NOT_FOUND', 'Yük yiyəsi tapılmadı.');
    }

    if (method === 'PATCH') {
      const body = parseBody<UpdateClientRequest>(config);
      const existing = list[index];
      const rawPhone = body.phone !== undefined ? body.phone?.trim() || '' : undefined;
      const normalizedPhone =
        rawPhone === undefined
          ? existing.phone
          : rawPhone && rawPhone !== '+994'
            ? normalizeAzPhone(rawPhone)
            : null;

      const updated: Client = {
        ...existing,
        ...(body.display_name !== undefined ? { display_name: body.display_name.trim() } : {}),
        phone: normalizedPhone && normalizedPhone.length > 4 ? normalizedPhone : null,
        ...(body.notes !== undefined ? { notes: body.notes?.trim() || null } : {}),
      };
      list[index] = updated;
      db.clients[broker.id] = list;
      saveDb(db);
      return ok(config, updated);
    }

    if (method === 'DELETE') {
      list.splice(index, 1);
      db.clients[broker.id] = list;
      saveDb(db);
      return ok(config, { deleted: true });
    }
  }

  // --------------------------------------------------------------------------
  // 5. DASHBOARD SUMMARY & TRIPS PREVIEW
  // --------------------------------------------------------------------------

  if (method === 'GET' && path === '/finance/summary') {
    const broker = getAuthenticatedBroker(db, config);
    const trips = db.trips[broker.id] || [];
    const activeTrips = trips.filter((t) => t.status !== 'DELIVERED' && t.status !== 'CANCELLED');
    const pendingCmr = trips.filter((t) => t.cmr_status === 'PENDING' && t.status !== 'CANCELLED');

    const summary: FinanceSummary = {
      period: searchParams.get('month') || '2026-12',
      balances: {
        USD: {
          total_receivable: trips.length > 0 ? 18400 : 0,
          total_payable: trips.length > 0 ? 15900 : 0,
          net_profit: trips.length > 0 ? 2500 : 0,
          overdue_receivable: trips.length > 0 ? 3200 : 0,
        },
        AZN: {
          total_receivable: trips.length > 0 ? 8500 : 0,
          total_payable: trips.length > 0 ? 7100 : 0,
          net_profit: trips.length > 0 ? 1400 : 0,
          overdue_receivable: 0,
        },
      },
      pending_cmr_count: pendingCmr.length,
      active_trips_count: activeTrips.length,
    };

    return ok(config, summary);
  }

  if (method === 'GET' && path === '/trips') {
    const broker = getAuthenticatedBroker(db, config);
    const list = db.trips[broker.id] || [];
    return ok(config, list, 200, { page: 1, limit: 20, total: list.length });
  }

  fail(config, 404, 'NOT_FOUND', `Endpoint tapılmadı: ${method} ${path}`);
}
