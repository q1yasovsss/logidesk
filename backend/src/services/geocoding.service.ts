import { env } from '../config/env';

interface NominatimResponse {
  address?: {
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    county?: string;
    state?: string;
    road?: string;
    highway?: string;
    country?: string;
  };
}

/**
 * Resolves GPS coordinates into a human-readable Azerbaijani route/city label via OpenStreetMap Nominatim.
 */
export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  const fallback = `GPS koordinatı (${lat.toFixed(4)}, ${lng.toFixed(4)})`;

  if (env.NODE_ENV === 'test') {
    return fallback;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      lat
    )}&lon=${encodeURIComponent(lng)}&accept-language=az`;

    const res = await fetch(url, {
      headers: {
        'User-Agent': 'LogiDesk/1.1 (logistics-tracking)',
      },
      signal: controller.signal,
    });

    if (!res.ok) {
      return fallback;
    }

    const json = (await res.json()) as NominatimResponse;
    const addr = json.address;
    const locality =
      addr?.city ||
      addr?.town ||
      addr?.village ||
      addr?.municipality ||
      addr?.county ||
      addr?.state;

    const road = addr?.road || addr?.highway;
    if (locality) {
      return road ? `${locality}, ${road}` : `${locality} ətrafı`;
    }
    if (addr?.country) {
      return addr.country;
    }

    return fallback;
  } catch {
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}
