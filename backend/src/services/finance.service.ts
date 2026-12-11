import type { Prisma, PrismaClient } from '@prisma/client';
import { AppError } from '../utils/apiResponse';
import {
  formatDateOnly,
  getBakuTodayIso,
  parseDateOnlyToUtc,
  roundMoney,
} from '../utils/date';
import { serializePayment } from '../utils/serializers';
import type {
  CreatePaymentInput,
  FinanceSummaryQuery,
  ListPaymentsQuery,
} from '../validators/finance.schema';

interface TripSummaryCalcRow {
  status: string;
  cmr_status: string;
  client_price: Prisma.Decimal | number;
  client_currency: 'USD' | 'AZN';
  driver_price: Prisma.Decimal | number;
  driver_currency: 'USD' | 'AZN';
  payment_due_date: Date;
  created_at: Date;
  payments: Array<{
    direction: 'INCOMING_CLIENT' | 'OUTGOING_DRIVER';
    amount: Prisma.Decimal | number;
    currency: 'USD' | 'AZN';
  }>;
}

function computeCurrencySummary(
  currency: 'USD' | 'AZN',
  trips: TripSummaryCalcRow[],
  todayBaku: string
) {
  let totalReceivable = 0;
  let totalPayable = 0;
  let overdueReceivable = 0;
  let totalClientRevenue = 0;
  let totalDriverCost = 0;

  for (const trip of trips) {
    if (trip.status === 'CANCELLED') continue;

    if (trip.client_currency === currency) {
      const clientPrice = Number(trip.client_price);
      totalClientRevenue += clientPrice;

      const paidByClient = trip.payments
        .filter((p) => p.direction === 'INCOMING_CLIENT' && p.currency === currency)
        .reduce((sum, p) => sum + Number(p.amount), 0);

      const remainingClient = Math.max(0, clientPrice - paidByClient);
      totalReceivable += remainingClient;

      const dueDateStr = formatDateOnly(trip.payment_due_date);
      if (remainingClient > 0 && dueDateStr < todayBaku) {
        overdueReceivable += remainingClient;
      }
    }

    if (trip.driver_currency === currency) {
      const driverPrice = Number(trip.driver_price);
      totalDriverCost += driverPrice;

      const paidToDriver = trip.payments
        .filter((p) => p.direction === 'OUTGOING_DRIVER' && p.currency === currency)
        .reduce((sum, p) => sum + Number(p.amount), 0);

      const remainingDriver = Math.max(0, driverPrice - paidToDriver);
      totalPayable += remainingDriver;
    }
  }

  return {
    total_receivable: roundMoney(totalReceivable),
    total_payable: roundMoney(totalPayable),
    net_profit: roundMoney(totalClientRevenue - totalDriverCost),
    overdue_receivable: roundMoney(overdueReceivable),
  };
}

export class FinanceService {
  constructor(private readonly db: PrismaClient) {}

  async listPayments(brokerId: string, query: ListPaymentsQuery) {
    const { page, limit, currency, direction, trip_id, from, to } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.PaymentWhereInput = {
      broker_id: brokerId,
      ...(currency ? { currency } : {}),
      ...(direction ? { direction } : {}),
      ...(trip_id ? { trip_id } : {}),
      ...(from || to
        ? {
            paid_at: {
              ...(from ? { gte: parseDateOnlyToUtc(from) } : {}),
              ...(to ? { lte: parseDateOnlyToUtc(to) } : {}),
            },
          }
        : {}),
    };

    const [rows, total] = await this.db.$transaction([
      this.db.payment.findMany({
        where,
        include: {
          trip: {
            select: {
              trip_code: true,
              origin: true,
              destination: true,
              client: { select: { display_name: true } },
              driver: { select: { full_name: true } },
            },
          },
        },
        orderBy: [{ paid_at: 'desc' }, { created_at: 'desc' }],
        skip,
        take: limit,
      }),
      this.db.payment.count({ where }),
    ]);

    const items = rows.map((p) =>
      serializePayment(p, {
        trip_code: p.trip.trip_code,
        origin: p.trip.origin,
        destination: p.trip.destination,
        client_name: p.trip.client.display_name,
        driver_name: p.trip.driver.full_name,
      })
    );

    return {
      items,
      meta: {
        page,
        limit,
        total,
      },
    };
  }

  async createPayment(brokerId: string, input: CreatePaymentInput) {
    const trip = await this.db.trip.findFirst({
      where: { id: input.trip_id, broker_id: brokerId },
      select: {
        id: true,
        trip_code: true,
        origin: true,
        destination: true,
        client: { select: { display_name: true } },
        driver: { select: { full_name: true } },
      },
    });

    if (!trip) {
      throw new AppError(404, 'NOT_FOUND', 'Ödənişin aid olduğu reys tapılmadı.');
    }

    const created = await this.db.payment.create({
      data: {
        broker_id: brokerId,
        trip_id: trip.id,
        direction: input.direction,
        amount: input.amount,
        currency: input.currency,
        method: input.method,
        is_advance: input.is_advance,
        paid_at: parseDateOnlyToUtc(input.paid_at),
        note: input.note ?? null,
      },
    });

    return serializePayment(created, {
      trip_code: trip.trip_code,
      origin: trip.origin,
      destination: trip.destination,
      client_name: trip.client.display_name,
      driver_name: trip.driver.full_name,
    });
  }

  async deletePayment(brokerId: string, paymentId: string) {
    const result = await this.db.payment.deleteMany({
      where: { id: paymentId, broker_id: brokerId },
    });

    if (result.count === 0) {
      throw new AppError(404, 'NOT_FOUND', 'Ödəniş qeydi tapılmadı.');
    }

    return { deleted: true };
  }

  async getFinanceSummary(brokerId: string, query: FinanceSummaryQuery) {
    const todayBaku = getBakuTodayIso();

    const allTrips = (await this.db.trip.findMany({
      where: { broker_id: brokerId },
      select: {
        status: true,
        cmr_status: true,
        client_price: true,
        client_currency: true,
        driver_price: true,
        driver_currency: true,
        payment_due_date: true,
        created_at: true,
        payments: {
          select: {
            direction: true,
            amount: true,
            currency: true,
          },
        },
      },
    })) as TripSummaryCalcRow[];

    const activeTripsCount = allTrips.filter(
      (t) => t.status !== 'DELIVERED' && t.status !== 'CANCELLED'
    ).length;

    const pendingCmrCount = allTrips.filter(
      (t) => t.cmr_status === 'PENDING' && t.status !== 'CANCELLED'
    ).length;

    const balanceTrips = query.month
      ? allTrips.filter((t) => getBakuTodayIso(t.created_at).startsWith(query.month!))
      : allTrips;

    return {
      period: query.month || todayBaku.slice(0, 7),
      balances: {
        USD: computeCurrencySummary('USD', balanceTrips, todayBaku),
        AZN: computeCurrencySummary('AZN', balanceTrips, todayBaku),
      },
      pending_cmr_count: pendingCmrCount,
      active_trips_count: activeTripsCount,
    };
  }
}
