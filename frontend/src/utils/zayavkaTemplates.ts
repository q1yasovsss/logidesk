import type { CurrencyCode } from '../types/api';
import type { ZayavkaLanguage, ZayavkaTemplateType } from '../types/zayavka';

const AZ_MONTHS = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avqust',
  'sentyabr',
  'oktyabr',
  'noyabr',
  'dekabr',
];

const RU_MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

export function formatLongDocumentDate(isoDate: string, lang: ZayavkaLanguage): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return isoDate || '____';
  }
  const [year, monthStr, dayStr] = isoDate.split('-');
  const monthIdx = Math.max(0, Math.min(11, Number(monthStr) - 1));
  const dayNum = Number(dayStr);

  if (lang === 'ru') {
    return `«${String(dayNum).padStart(2, '0')}» ${RU_MONTHS_GENITIVE[monthIdx]} ${year} г.`;
  }
  return `«${String(dayNum).padStart(2, '0')}» ${AZ_MONTHS[monthIdx]} ${year}-ci il`;
}

export function formatShortDocumentDate(isoDate: string, lang: ZayavkaLanguage): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return isoDate || '____';
  }
  const [year, monthStr, dayStr] = isoDate.split('-');
  const monthIdx = Math.max(0, Math.min(11, Number(monthStr) - 1));
  const dayNum = Number(dayStr);

  if (lang === 'ru') {
    return `${dayNum} ${RU_MONTHS_GENITIVE[monthIdx]} ${year} г.`;
  }
  return `${dayNum} ${AZ_MONTHS[monthIdx]} ${year}`;
}

export function formatFreightCostDisplay(
  amount: string,
  currency: CurrencyCode,
  lang: ZayavkaLanguage
): string {
  const numeric = Number(amount);
  if (!numeric || numeric <= 0) return '';
  const formatted = new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(numeric);

  if (currency === 'USD') {
    return lang === 'ru' ? `${formatted} Долл. США (USD)` : `${formatted} ABŞ dolları (USD)`;
  }
  return lang === 'ru' ? `${formatted} AZN (азерб. манат)` : `${formatted} AZN (manat)`;
}

export const TEMPLATE_META: Record<
  ZayavkaTemplateType,
  {
    badge: string;
    titleAz: string;
    subtitleAz: string;
    whenToUseAz: string;
  }
> = {
  CONTRACT_ORDER: {
    badge: 'Şablon 1',
    titleAz: 'Birdəfəlik Müqavilə-Zayavka',
    subtitleAz: 'Договор – Заявка на автоперевозку',
    whenToUseAz:
      'Ayrı çərçivə müqaviləsi olmadıqda birbaşa daşıyıcı / sürücü ilə bağlanan birdəfəlik hüquqi sənəd (8 maddəli öhdəlik, ara məntəqə, pasport və rekvizitlər).',
  },
  EXPEDITION_ANNEX: {
    badge: 'Şablon 2',
    titleAz: 'Ekspedisiya Zayavkası (Müqaviləyə əlavə)',
    subtitleAz: 'Заявка на ТЭУ к договору № ...',
    whenToUseAz:
      'Mövcud çərçivə müqaviləsi olan beynəlxalq gömrük yükləri üçün (XİFMN / ТНВЭД kodu, Yükgöndərən, CMR 13-cü qrafa gömrük postu, Yükalan, T1 və 50%/50% ödəniş).',
  },
};

export const DEFAULT_BOILERPLATE = {
  paymentTermsContract: {
    az: 'Yükləmə zamanı',
    ru: 'На загрузке',
  },
  specialConditionsContract: {
    az: 'Yoxdur',
    ru: 'нет',
  },
  specialConditionsExpedition: {
    az:
      'Yükləmə və gömrük rəsmiləşdirilməsi üçün vaxt: göndərmə ölkəsində 48 saat / təyinat ölkəsində 48 saat.\nNormadan artıq boşdayanma cəriməsi: hər başlayan sutka üçün 100,00 ABŞ dolları.\nYükün ixrac rəsmiləşdirilməsi və T1 sənədi daşıyıcı tərəfindən təmin edilir.',
    ru:
      'Время на погрузку и таможенное оформление в Турции 48ч/ в РФ 48 часов.\nСверхнормативный простой 100,00 Долл. США /каждые начавшиеся сутки.\nЭкспортное оформление груза и T1 силами перевозчика.',
  },
  paymentTermsExpedition: {
    az:
      '50% avans nəqliyyat vasitəsi yükləndikdən sonra, 50% yük boşaldıldıqdan, hesabat sənədlərinin skan surətləri və orijinal CMR göndəriş qəbzi təqdim edildikdən sonra 5 bank günü ərzində.',
    ru:
      '50% предоплата после погрузки ТС, 50% после выгрузки ТС по сканам отчетных документов и квитку об отправке оригинала CMR в течении 5 банковских дней.',
  },
} as const;

export function getContractOrderClauses(
  lang: ZayavkaLanguage,
  demurrageUsd: string
): string[] {
  const rate = demurrageUsd.trim() || '100';

  if (lang === 'ru') {
    return [
      '1. Данный договор-заявка является разовым и имеет полную юридическую силу.',
      '2. Заказчик подтверждает, что в отправленном им грузе отсутствуют предметы, категорически запрещённые к перевозке, а именно: взрывчатые, самовозгорающиеся, легковоспламеняющиеся, отравляющие, ядовитые, едкие и зловонные вещества.',
      '3. Заказчик обязуется предоставить все необходимые условия для погрузки/разгрузки груза, обеспечить подъездные пути.',
      '4. Заказчик должен предоставить в 2-х экземплярах товарно-транспортную накладную установленной формы, а также комплект документов, необходимых для перевозки груза.',
      `5. За сверхнормативный простой, определяемый на основании договора, при условии своевременного (до начала простоя) информирования Исполнителем и при наличии карты простоя, за каждые полные 24 часа Заказчик уплачивает штраф в размере ${rate} дол. США.`,
      '6. Заказчик обязуется информировать Перевозчика обо всех случаях переадресовок, перегрузов и непредвиденных обстоятельствах. Перевозчик несет полную ответственность за доставку груза.',
      '7. Перевозчик обязуется предоставить Заказчику факсимильные документы (фото хорошего качества) после выгрузки в течение 1 дня.',
      '8. Факсимильная копия договора действительна до передачи его оригинала.',
    ];
  }

  return [
    '1. Hazırkı müqavilə-zayavka birdəfəlikdir və tam hüquqi qüvvəyə malikdir.',
    '2. Sifarişçi göndərilən yükün tərkibində daşınması qəti qadağan olunan maddələrin — partlayıcı, öz-özünə alışan, tezalışan, zəhərləyici, zəhərli, aşındırıcı və kəskin qoxulu maddələrin olmadığını təsdiq edir.',
    '3. Sifarişçi yükün yüklənməsi və boşaldılması üçün bütün zəruri şəraiti yaratmağı və giriş yollarını təmin etməyi öhdəsinə götürür.',
    '4. Sifarişçi müəyyən edilmiş formada 2 nüsxədə əmtəə-nəqliyyat qaiməsini, habelə yükün daşınması üçün tələb olunan bütün sənəd dəstini təqdim etməlidir.',
    `5. Müqavilə əsasında müəyyən edilən normadan artıq boşdayanmaya görə, İcraçı tərəfindən vaxtında (boşdayanma başlamazdan əvvəl) məlumat verilməsi və boşdayanma aktının mövcudluğu şərti ilə, hər tam 24 saat üçün Sifarişçi ${rate} ABŞ dolları məbləğində cərimə ödəyir.`,
    '6. Sifarişçi ünvan dəyişikliyi, artıq yüklənmə və gözlənilməz hallar barədə Daşıyıcını dərhal məlumatlandırmağı öhdəsinə götürür. Daşıyıcı yükün çatdırılmasına görə tam məsuliyyət daşıyır.',
    '7. Daşıyıcı yük boşaldıldıqdan sonra 1 gün ərzində təhvil sənədlərinin (CMR) keyfiyyətli foto/skan surətlərini Sifarişçiyə təqdim etməyi öhdəsinə götürür.',
    '8. Müqavilənin skan/elektron surəti onun orijinalı təhvil verilənə qədər hüquqi qüvvəyə malikdir.',
  ];
}

export const CONTRACT_ORDER_LABELS = {
  az: {
    titlePrefix: 'Müqavilə – Zayavka №',
    subtitle: 'avtomobil yükdaşımaları üzrə',
    manager: 'Menecer',
    phone: 'tel.',
    email: 'e-poçt',
    rows: {
      loadingDateTime: 'Yükləmə tarixi və saatı',
      route: 'Daşıma marşrutu',
      vehicleData: 'Avtomobil məlumatları',
      loadingPlace: 'Yükləmə yeri (ünvan, əlaqəli şəxslər)',
      intermediatePoint: 'Ara məntəqə',
      unloadingPlace: 'Boşaltma yeri (ünvan, əlaqəli şəxslər)',
      cargoDetails: 'Yükün növü, miqdarı, brutto çəkisi, bəyan edilmiş dəyəri',
      deliveryDateTime: 'Razılaşdırılmış çatdırılma tarixi və saatı',
      freightCost: 'Daşıma haqqı',
      paymentTerms: 'Ödəniş şərtləri, forması və müddəti',
      specialConditions: 'Xüsusi şərtlər',
      plateLabel: 'Avtomobilin nömrəsi:',
      driverShort: 'Sürücü:',
      passportShort: 'Pasport:',
    },
    customerSignTitle: 'Sifarişçi',
    carrierSignTitle: 'İcraçı',
  },
  ru: {
    titlePrefix: 'Договор – Заявка №',
    subtitle: 'на автоперевозку',
    manager: 'Менеджер',
    phone: 'тел.',
    email: 'эл. Почта',
    rows: {
      loadingDateTime: 'Дата и время загрузки',
      route: 'Маршрут перевозки',
      vehicleData: 'Данные по а/м',
      loadingPlace: 'Место погрузки груза (адрес, контактные лица)',
      intermediatePoint: 'Промежуточная точка',
      unloadingPlace: 'Место разгрузки груза (адрес, контактные лица)',
      cargoDetails: 'Род груза, его количество, вес брутто, объявленная стоимость',
      deliveryDateTime: 'Согласованная дата и время доставки груза',
      freightCost: 'Стоимость перевозки',
      paymentTerms: 'Условия, форма и срок оплаты',
      specialConditions: 'Особые условия',
      plateLabel: 'Номер автомобиля:',
      driverShort: 'Вод.:',
      passportShort: 'Паспорт:',
    },
    customerSignTitle: 'Заказчик',
    carrierSignTitle: 'Исполнитель',
  },
} as const;

export const EXPEDITION_ANNEX_LABELS = {
  az: {
    rows: {
      cargoAndTnved: 'Yükün adı və XİFMN (ТНВЭД) kodu',
      weight: 'Yükün çəkisi',
      vehicleType: 'Nəqliyyat vasitəsinin tipi',
      packagesCount: 'Yük yerlərinin sayı',
      handoverDate: 'Yükün daşıma üçün təhvil verilmə tarixi',
      originAddress: 'Göndərmə məntəqəsi (ünvan)',
      shipper: 'Yükgöndərən (ad, ünvan, telefon, e-mail)',
      customsPlace: 'Gömrük rəsmiləşdirmə yeri (CMR 13-cü qrafa üçün)',
      consignee: 'Yükalan (ad, ünvan, telefon, e-mail)',
      destinationAddress: 'Təyinat məntəqəsi (Boşaltma ünvanı)',
      specialRequirements: 'Əlavə tələblər və xüsusi daşıma şərtləri',
      agreedCost: 'Razılaşdırılmış daşıma haqqı',
    },
    agreedCustomer: 'Razılaşdırıldı, Sifarişçi tərəfindən',
    agreedCarrier: 'Razılaşdırıldı, Daşıyıcı tərəfindən',
    dateWord: 'Tarix',
  },
  ru: {
    rows: {
      cargoAndTnved: 'Наименование груза и код ТНВЭД',
      weight: 'Вес груза',
      vehicleType: 'Тип транспортного средства',
      packagesCount: 'Количество грузовых мест',
      handoverDate: 'Дата передачи груза для организации перевозки',
      originAddress: 'Пункт отправления (адрес)',
      shipper: 'Грузоотправитель (наименование, адрес, телефон, e-mail)',
      customsPlace: 'Место таможенного оформления (Для 13 графы CMR)',
      consignee: 'Грузополучатель (наименование, адрес, телефон, e-mail)',
      destinationAddress: 'Пункт назначения (Адрес выгрузки)',
      specialRequirements: 'Дополнительные требования и особые условия перевозки',
      agreedCost: 'Согласованная стоимость перевозки',
    },
    agreedCustomer: 'Согласовано, от Заказчика',
    agreedCarrier: 'Согласовано, от Перевозчика',
    dateWord: 'Дата',
  },
} as const;
