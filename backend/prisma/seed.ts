import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function seedAdmin(params: {
  fullName: string;
  companyName: string;
  phone: string;
  password: string;
}) {
  const existing = await prisma.broker.findUnique({
    where: { phone: params.phone },
    select: { id: true, full_name: true, phone: true, role: true, status: true },
  });

  if (existing) {
    if (existing.role === 'ADMIN' && existing.status === 'ACTIVE') {
      return existing;
    }

    return prisma.broker.update({
      where: { id: existing.id },
      data: {
        role: 'ADMIN',
        status: 'ACTIVE',
        approved_at: new Date(),
      },
      select: { id: true, full_name: true, phone: true, role: true, status: true },
    });
  }

  const passwordHash = await bcrypt.hash(params.password, 10);

  return prisma.broker.create({
    data: {
      full_name: params.fullName,
      company_name: params.companyName,
      phone: params.phone,
      password_hash: passwordHash,
      role: 'ADMIN',
      status: 'ACTIVE',
      approved_at: new Date(),
    },
    select: { id: true, full_name: true, phone: true, role: true, status: true },
  });
}

async function main() {
  const admins = [
    {
      fullName: 'Məhəmməd Qiyasov',
      companyName: 'LogiDesk Core Team',
      phone: process.env.SEED_ADMIN_MAHAMMAD_PHONE || '+994501112233',
      password: process.env.SEED_ADMIN_MAHAMMAD_PASSWORD || 'Admin2026!',
    },
    {
      fullName: 'Cəlil',
      companyName: 'LogiDesk Core Team',
      phone: process.env.SEED_ADMIN_JALIL_PHONE || '+994501112244',
      password: process.env.SEED_ADMIN_JALIL_PASSWORD || 'Admin2026!',
    },
  ];

  for (const admin of admins) {
    const seeded = await seedAdmin(admin);
    console.log(`[seed] Admin ready: ${seeded.full_name} (${seeded.phone}) -> ${seeded.role}/${seeded.status}`);
  }
}

main()
  .catch((err) => {
    console.error('[seed] Failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
