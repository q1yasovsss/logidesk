import type { CurrencyCode } from './api';

export type ZayavkaTemplateType = 'CONTRACT_ORDER' | 'EXPEDITION_ANNEX';
export type ZayavkaLanguage = 'az' | 'ru';

export interface ZayavkaFormData {
  template: ZayavkaTemplateType;
  lang: ZayavkaLanguage;

  // Document & Contract Identifiers
  docNumber: string;
  docDate: string; // YYYY-MM-DD
  masterContractNo: string; // For EXPEDITION_ANNEX (e.g. "27 180")
  masterContractDate: string; // YYYY-MM-DD

  // Parties (Заказчик / Sifarişçi & Исполнитель / Daşıyıcı)
  customerCompany: string;
  customerDirector: string;
  customerRequisites: string;
  carrierCompany: string;
  carrierDirector: string;
  carrierRequisites: string;

  // Manager / Dispatcher Line (Template 1)
  managerName: string;
  managerPhone: string;
  managerEmail: string;

  // Route & Dates
  loadingDateTime: string;
  routeSummary: string;
  loadingPlaceAndContacts: string;
  intermediatePoint: string;
  unloadingPlaceAndContacts: string;
  deliveryDateTime: string;

  // Customs & Expedition Specifics (Template 2)
  cargoNameAndTnved: string; // Наименование груза и код ТНВЭД
  cargoWeight: string;
  cargoPackagesCount: string; // Количество грузовых мест
  shipperDetails: string; // Грузоотправитель (наименование, адрес, телефон, e-mail)
  customsClearancePlace: string; // Место таможенного оформления (Для 13 графы CMR)
  consigneeDetails: string; // Грузополучатель (наименование, адрес, телефон, e-mail)

  // Vehicle & Driver
  truckType: string;
  truckPlate: string;
  trailerPlate: string;
  driverName: string;
  driverPhone: string;
  driverPassport: string;

  // Freight Cost, Payment & Conditions
  freightAmount: string;
  freightCurrency: CurrencyCode;
  showFreightAmount: boolean;
  paymentTermsContract: string; // Template 1: e.g. "На загрузке" / "Yükləmə zamanı"
  paymentTermsExpedition: string; // Template 2: detailed 50%/50% CMR terms
  specialConditionsContract: string; // Template 1: "Особые условия"
  specialConditionsExpedition: string; // Template 2: 48h / $100 demurrage / T1
  demurragePerDayUsd: string; // Clause 5 in Template 1 (default "100")

  // Stamp Overlay
  stampImageUrl: string | null;
  includeStamp: boolean;
}
