import { env } from '../config/env';

export interface LocationRequestMessageParams {
  phone: string;
  routeLabel: string;
  trackingUrl: string;
  brokerName: string;
}

export class WhatsAppService {
  private async sendText(phone: string, message: string): Promise<boolean> {
    if (env.WHATSAPP_PROVIDER === 'log' || env.NODE_ENV === 'test') {
      if (env.NODE_ENV !== 'test') {
        console.info(`[LogiDesk WhatsApp:${env.WHATSAPP_PROVIDER}] To ${phone}: ${message}`);
      }
      return true;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    try {
      if (env.WHATSAPP_PROVIDER === 'greenapi') {
        const instanceId = env.GREEN_API_INSTANCE_ID?.trim();
        const token = env.GREEN_API_TOKEN?.trim();
        if (!instanceId || !token) {
          console.warn('[WhatsApp] GREEN_API credentials missing; skipping external send.');
          return false;
        }
        const digits = phone.replace(/\D/g, '');
        const res = await fetch(
          `https://api.green-api.com/waInstance${encodeURIComponent(instanceId)}/sendMessage/${encodeURIComponent(token)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chatId: `${digits}@c.us`,
              message,
            }),
            signal: controller.signal,
          }
        );
        if (!res.ok) {
          console.warn(`[WhatsApp] Green-API responded with ${res.status}`);
          return false;
        }
        return true;
      }

      if (env.WHATSAPP_PROVIDER === 'cloud_api') {
        const token = env.WHATSAPP_CLOUD_TOKEN?.trim();
        const phoneNumberId = env.WHATSAPP_CLOUD_PHONE_NUMBER_ID?.trim();
        if (!token || !phoneNumberId) {
          console.warn('[WhatsApp] Cloud API credentials missing; skipping external send.');
          return false;
        }
        const digits = phone.replace(/\D/g, '');
        const res = await fetch(
          `https://graph.facebook.com/v20.0/${encodeURIComponent(phoneNumberId)}/messages`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              messaging_product: 'whatsapp',
              to: digits,
              type: 'text',
              text: { body: message },
            }),
            signal: controller.signal,
          }
        );
        if (!res.ok) {
          console.warn(`[WhatsApp] Cloud API responded with ${res.status}`);
          return false;
        }
        return true;
      }

      return false;
    } catch (err) {
      console.warn('[WhatsApp] Delivery error (non-fatal):', err);
      return false;
    } finally {
      clearTimeout(timer);
    }
  }

  async sendOtp(phone: string, code: string): Promise<boolean> {
    const message = `LogiDesk şifrə bərpa kodu: ${code}. Kod 5 dəqiqə ərzində etibarlıdır. Bu kodu heç kimlə paylaşmayın.`;
    return this.sendText(phone, message);
  }

  async sendLocationRequest(params: LocationRequestMessageParams): Promise<boolean> {
    const message = `Salam! [${params.routeLabel}] yükü üzrə (${params.brokerName}) hazırda haradasınız? Zəhmət olmasa dayanacaqda bu linkə daxil olub yerinizi bildirin: ${params.trackingUrl}`;
    return this.sendText(params.phone, message);
  }

  async sendAccountApproved(phone: string, fullName: string): Promise<boolean> {
    const message = `Salam, ${fullName}! LogiDesk hesabınız təsdiqləndi və aktivləşdirildi. Sistemə daxil ola bilərsiniz: ${env.publicAppUrl}`;
    return this.sendText(phone, message);
  }
}
