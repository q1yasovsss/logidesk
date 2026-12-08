import { env } from './config/env';
import { prisma } from './config/prisma';
import { buildApp } from './app';

async function start() {
  const app = await buildApp({ prisma });
  let isShuttingDown = false;

  const shutdown = async (signal: NodeJS.Signals) => {
    if (isShuttingDown) return;
    isShuttingDown = true;

    app.log.info({ signal }, 'Graceful shutdown initiated');

    const forceTimer = setTimeout(() => {
      app.log.error('Graceful shutdown timed out, forcing exit');
      process.exit(1);
    }, 10_000);
    forceTimer.unref();

    try {
      await app.close();
      await prisma.$disconnect();
      clearTimeout(forceTimer);
      app.log.info('Server and database connections closed cleanly');
      process.exit(0);
    } catch (err) {
      app.log.error({ err }, 'Error during graceful shutdown');
      process.exit(1);
    }
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));

  try {
    await prisma.$connect();
    await app.listen({ host: env.HOST, port: env.PORT });
    app.log.info(`LogiDesk backend listening on http://${env.HOST}:${env.PORT}`);
  } catch (err) {
    app.log.error({ err }, 'Failed to start server');
    await prisma.$disconnect();
    process.exit(1);
  }
}

void start();
