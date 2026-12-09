import type { ZayavkaFormData } from '../../types/zayavka';
import {
  CONTRACT_ORDER_LABELS,
  EXPEDITION_ANNEX_LABELS,
  formatFreightCostDisplay,
  formatLongDocumentDate,
  formatShortDocumentDate,
  getContractOrderClauses,
} from '../../utils/zayavkaTemplates';

interface ZayavkaPreviewSheetProps {
  data: ZayavkaFormData;
}

export function ZayavkaPreviewSheet({ data }: ZayavkaPreviewSheetProps) {
  if (data.template === 'CONTRACT_ORDER') {
    return <ContractOrderSheet data={data} />;
  }
  return <ExpeditionAnnexSheet data={data} />;
}

// ============================================================================
// TEMPLATE 1 LIVE PREVIEW: Договор – Заявка на автоперевозку (2nd .docx)
// ============================================================================
function ContractOrderSheet({ data }: { data: ZayavkaFormData }) {
  const labels = CONTRACT_ORDER_LABELS[data.lang];
  const clauses = getContractOrderClauses(data.lang, data.demurragePerDayUsd);

  const custName = data.customerCompany.trim() || '_____________________';
  const custDir = data.customerDirector.trim() || '_________________';
  const carrName = data.carrierCompany.trim() || '_____________________';
  const carrDir = data.carrierDirector.trim() || '_________________';

  const freightDisplay = data.showFreightAmount
    ? formatFreightCostDisplay(data.freightAmount, data.freightCurrency, data.lang)
    : '—';

  const plateDisplay = [
    data.truckPlate,
    data.trailerPlate && data.trailerPlate !== '—' ? data.trailerPlate : '',
  ]
    .filter(Boolean)
    .join(' / ');

  const cargoSummary = [
    data.cargoNameAndTnved,
    data.cargoWeight ? `${data.cargoWeight} ${data.lang === 'ru' ? 'т' : 'ton'}` : '',
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="rounded-md border border-slate-300 bg-white p-5 text-[11.5px] leading-relaxed text-slate-900 shadow-sm sm:p-8">
      {/* Header */}
      <div className="text-center">
        <div className="text-sm font-bold tracking-tight text-slate-950">
          {labels.titlePrefix} {data.docNumber || '____'}
        </div>
        <div className="text-xs font-semibold text-slate-800">{labels.subtitle}</div>
      </div>

      {/* Legal Preamble */}
      <p className="mt-3.5 text-justify text-[11px] leading-[1.45] text-slate-800 break-words">
        {data.lang === 'ru' ? (
          <>
            «<strong>{custName}</strong>», именуемое в дальнейшем <strong>«Заказчик»</strong>, от
            имени которого действует директор <strong>{custDir}</strong>, на основании Устава, с
            одной стороны, и «<strong>{carrName}</strong>» в лице Генерального директора{' '}
            <strong>{carrDir}</strong>, в дальнейшем <strong>«Исполнитель»</strong>, с другой
            стороны, заключили настоящий договор о нижеследующем: Перевозчик принимает на себя
            обязательство по перевозке груза, принадлежащего Заказчику, а Заказчик обязуется
            оплатить оказанные услуги согласно тарифам Перевозчика.{' '}
            <strong>Условия выполнения договора-заявки:</strong>
          </>
        ) : (
          <>
            Bir tərəfdən Nizamnamə əsasında fəaliyyət göstərən direktor <strong>{custDir}</strong>{' '}
            şəxsində «<strong>{custName}</strong>» (bundan sonra <strong>«Sifarişçi»</strong>),
            digər tərəfdən baş direktor <strong>{carrDir}</strong> şəxsində «
            <strong>{carrName}</strong>» (bundan sonra <strong>«İcraçı»</strong>) aşağıdakılar
            barədə hazırkı müqaviləni bağladılar: Daşıyıcı Sifarişçiyə məxsus yükün daşınması
            öhdəliyini üzərinə götürür, Sifarişçi isə göstərilən xidmətlərin haqqını Daşıyıcının
            tariflərinə uyğun ödəməyi öhdəsinə götürür.{' '}
            <strong>Müqavilə-zayavkanın icra şərtləri:</strong>
          </>
        )}
      </p>

      {/* Manager Right Line */}
      <div className="mt-2.5 flex flex-wrap justify-end gap-x-3 gap-y-1 text-[11px] text-slate-700 tabular">
        <span>
          {labels.manager}: <strong className="font-medium">{data.managerName || '—'}</strong>
        </span>
        <span>
          {labels.phone} <strong className="font-medium">{data.managerPhone || '—'}</strong>
        </span>
        {data.managerEmail && (
          <span>
            {labels.email}: <strong className="font-medium">{data.managerEmail}</strong>
          </span>
        )}
      </div>

      {/* 12-Row Contract Table (table-fixed prevents column shifting or awkward wrapping) */}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[520px] table-fixed border-collapse border border-slate-800 text-[11px]">
          <tbody>
            <ContractRow label={labels.rows.loadingDateTime} value={data.loadingDateTime} />
            <ContractRow label={labels.rows.route} value={data.routeSummary} />
            <ContractRow label={labels.rows.vehicleData} value={data.truckType} />
            <ContractRow label={labels.rows.loadingPlace} value={data.loadingPlaceAndContacts} />
            <ContractRow label={labels.rows.intermediatePoint} value={data.intermediatePoint} />
            <ContractRow label={labels.rows.unloadingPlace} value={data.unloadingPlaceAndContacts} />
            <ContractRow label={labels.rows.cargoDetails} value={cargoSummary} />
            <ContractRow label={labels.rows.deliveryDateTime} value={data.deliveryDateTime} />
            <ContractRow label={labels.rows.freightCost} value={freightDisplay} boldValue />
            <ContractRow label={labels.rows.paymentTerms} value={data.paymentTermsContract} />
            <ContractRow
              label={labels.rows.specialConditions}
              value={data.specialConditionsContract}
            />
            <tr>
              <td className="w-[38%] border border-slate-800 px-2.5 py-1.5 align-top font-semibold text-slate-900 break-words">
                {labels.rows.plateLabel}{' '}
                <span className="font-mono font-bold tabular">{plateDisplay || '—'}</span>
              </td>
              <td className="w-[62%] border border-slate-800 px-2.5 py-1.5 align-top text-slate-900">
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  <span>
                    <strong>{labels.rows.driverShort}</strong> {data.driverName || '—'}
                  </span>
                  <span className="tabular">
                    <strong>{labels.rows.passportShort}</strong>{' '}
                    <span className="font-mono">{data.driverPassport || '—'}</span>
                  </span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 8 Legal Clauses */}
      <div className="mt-3.5 space-y-1 text-[10.5px] leading-[1.4] text-slate-800 break-words">
        {clauses.map((clause) => (
          <p key={clause}>{clause}</p>
        ))}
      </div>

      {/* 2-Column Requisites & Signatures */}
      <div className="mt-5 grid grid-cols-2 gap-6 pt-2 text-[11px]">
        <div className="relative min-w-0">
          <div className="font-bold text-slate-950">{labels.customerSignTitle}</div>
          <div className="mt-1.5 min-h-[68px] whitespace-pre-line break-words text-[10.5px] text-slate-700">
            {data.customerRequisites.trim() ||
              `${data.customerCompany}\n${data.managerPhone}`}
          </div>
          <div className="mt-4 space-y-3">
            <div className="border-b border-slate-700" />
            <div className="border-b border-slate-700" />
          </div>

          {data.includeStamp && data.stampImageUrl && (
            <img
              src={data.stampImageUrl}
              alt="Möhür"
              className="pointer-events-none absolute bottom-1 right-2 max-h-20 max-w-[100px] object-contain opacity-90"
            />
          )}
        </div>

        <div className="min-w-0">
          <div className="font-bold text-slate-950">{labels.carrierSignTitle}</div>
          <div className="mt-1.5 min-h-[68px] whitespace-pre-line break-words text-[10.5px] text-slate-700">
            {data.carrierRequisites.trim() ||
              `${data.carrierCompany || data.driverName}\n${plateDisplay}\n${data.driverPhone}`}
          </div>
          <div className="mt-4 space-y-3">
            <div className="border-b border-slate-700" />
            <div className="border-b border-slate-700" />
          </div>
        </div>
      </div>

      <div className="mt-5 text-center text-[10px] text-slate-400 tabular">
        {data.lang === 'ru'
          ? `Страница 1 из 1 • ${formatShortDocumentDate(data.docDate, 'ru')}`
          : `Səhifə 1 / 1 • ${formatShortDocumentDate(data.docDate, 'az')}`}
      </div>
    </div>
  );
}

function ContractRow({
  label,
  value,
  boldValue = false,
}: {
  label: string;
  value: string;
  boldValue?: boolean;
}) {
  return (
    <tr>
      <td className="w-[38%] border border-slate-800 px-2.5 py-1.5 align-top font-semibold text-slate-900 break-words">
        {label}
      </td>
      <td
        className={`w-[62%] border border-slate-800 px-2.5 py-1.5 align-top whitespace-pre-line break-words ${
          boldValue ? 'font-semibold text-slate-950 tabular' : 'text-slate-800'
        }`}
      >
        {value || '\u00A0'}
      </td>
    </tr>
  );
}

// ============================================================================
// TEMPLATE 2 LIVE PREVIEW: Заявка на ТЭУ к договору (3rd .docx)
// ============================================================================
function ExpeditionAnnexSheet({ data }: { data: ZayavkaFormData }) {
  const labels = EXPEDITION_ANNEX_LABELS[data.lang];
  const contractNo = data.masterContractNo.trim() || '____';
  const contractDateLong = formatLongDocumentDate(data.masterContractDate, data.lang);
  const custCompany = data.customerCompany.trim() || 'ООО «________»';

  const plateSummary = [
    data.truckType,
    data.truckPlate
      ? `${data.truckPlate}${data.trailerPlate && data.trailerPlate !== '—' ? ` / ${data.trailerPlate}` : ''}`
      : '',
  ]
    .filter(Boolean)
    .join(' — ');

  const freightLine = data.showFreightAmount
    ? formatFreightCostDisplay(data.freightAmount, data.freightCurrency, data.lang)
    : '';
  const combinedCost = [freightLine, data.paymentTermsExpedition.trim()]
    .filter(Boolean)
    .join('\n');

  const docDateShort = formatShortDocumentDate(data.docDate, data.lang);
  const custSigName = data.customerDirector.trim() || data.managerName.trim() || '__________';
  const carrSigName = data.carrierDirector.trim() || data.driverName.trim() || '__________';

  return (
    <div className="rounded-md border border-slate-300 bg-white p-5 font-serif text-[12px] leading-relaxed text-slate-900 shadow-sm sm:p-8">
      {/* Formal Title */}
      <h2 className="text-center text-sm font-bold leading-snug text-slate-950 break-words">
        {data.lang === 'ru' ? (
          <>
            Заявка на организацию предоставления транспортно-экспедиционных услуг к договору{' '}
            <span className="whitespace-nowrap">№ {contractNo}</span> от{' '}
            <span className="whitespace-nowrap">{contractDateLong}</span>
          </>
        ) : (
          <>
            <span className="whitespace-nowrap">{contractDateLong}</span> tarixli{' '}
            <span className="whitespace-nowrap">№ {contractNo}</span> müqaviləyə əsasən
            nəqliyyat-ekspedisiya xidmətlərinin təşkili üzrə Zayavka
          </>
        )}
      </h2>

      {/* Intro Line */}
      <p className="mt-3.5 text-xs leading-relaxed text-slate-800 break-words">
        {data.lang === 'ru'
          ? `Настоящим ${custCompany} просит Вас оказать транспортно-экспедиционные услуги в соответствии с условиями, указанными ниже:`
          : `Bununla ${custCompany} aşağıda göstərilən şərtlərə uyğun olaraq nəqliyyat-ekspedisiya xidmətlərinin göstərilməsini sizdən xahiş edir:`}
      </p>

      {/* 12-Row Customs Table */}
      <div className="mt-3.5 overflow-x-auto">
        <table className="w-full min-w-[520px] table-fixed border-collapse border border-slate-800 text-[11.5px]">
          <tbody>
            <ExpeditionRow label={labels.rows.cargoAndTnved} value={data.cargoNameAndTnved} />
            <ExpeditionRow
              label={labels.rows.weight}
              value={
                data.cargoWeight
                  ? `${data.cargoWeight} ${data.lang === 'ru' ? 'т' : 'ton'}`
                  : ''
              }
            />
            <ExpeditionRow label={labels.rows.vehicleType} value={plateSummary} />
            <ExpeditionRow label={labels.rows.packagesCount} value={data.cargoPackagesCount} />
            <ExpeditionRow
              label={labels.rows.handoverDate}
              value={data.loadingDateTime || docDateShort}
            />
            <ExpeditionRow
              label={labels.rows.originAddress}
              value={data.loadingPlaceAndContacts}
            />
            <ExpeditionRow label={labels.rows.shipper} value={data.shipperDetails} tall />
            <ExpeditionRow
              label={labels.rows.customsPlace}
              value={data.customsClearancePlace}
              tall
            />
            <ExpeditionRow label={labels.rows.consignee} value={data.consigneeDetails} tall />
            <ExpeditionRow
              label={labels.rows.destinationAddress}
              value={data.unloadingPlaceAndContacts}
            />
            <ExpeditionRow
              label={labels.rows.specialRequirements}
              value={data.specialConditionsExpedition}
              tall
            />
            <ExpeditionRow label={labels.rows.agreedCost} value={combinedCost} tall />
          </tbody>
        </table>
      </div>

      {/* Approval Signature Lines */}
      <div className="mt-8 space-y-7 text-xs text-slate-900">
        <div className="relative break-words">
          <span>
            {labels.agreedCustomer}{' '}
            <span className="inline-block w-36 border-b border-slate-800 align-baseline" /> /{' '}
            <strong>{custSigName}</strong> / {labels.dateWord} {docDateShort}
          </span>

          {data.includeStamp && data.stampImageUrl && (
            <img
              src={data.stampImageUrl}
              alt="Möhür"
              className="pointer-events-none absolute -top-8 left-48 max-h-20 max-w-[100px] object-contain opacity-90"
            />
          )}
        </div>

        <div className="break-words">
          <span>
            {labels.agreedCarrier}{' '}
            <span className="inline-block w-36 border-b border-slate-800 align-baseline" /> /{' '}
            <strong>{carrSigName}</strong> / {labels.dateWord} {docDateShort}
          </span>
        </div>
      </div>
    </div>
  );
}

function ExpeditionRow({
  label,
  value,
  tall = false,
}: {
  label: string;
  value: string;
  tall?: boolean;
}) {
  return (
    <tr>
      <td
        className={`w-[44%] border border-slate-800 px-2.5 align-top text-slate-900 break-words ${
          tall ? 'py-2.5' : 'py-1.5'
        }`}
      >
        {label}
      </td>
      <td
        className={`w-[56%] border border-slate-800 px-2.5 align-top whitespace-pre-line break-words text-slate-900 ${
          tall ? 'min-h-[48px] py-2.5' : 'py-1.5'
        }`}
      >
        {value || '\u00A0'}
      </td>
    </tr>
  );
}
