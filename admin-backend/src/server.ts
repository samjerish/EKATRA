import { createAdminApp } from './app.js';
import { connectAdminDatabase } from './config/db.js';
import { env } from './config/env.js';
import { seedAdminAccounts } from './seed.js';

async function bootstrap() {
  try {
    await connectAdminDatabase();
    await seedAdminAccounts();

    const app = createAdminApp();
    app.listen(env.port, '127.0.0.1', () => {
      console.log(`[ADMIN-API] EKATRA Admin server listening locally on http://127.0.0.1:${env.port}`);
      console.log(`[ADMIN-API] Member projection source: ${env.memberServiceUrl}`);
    });
  } catch (err) {
    console.error('[ADMIN-API] Fatal startup error:', err);
    process.exit(1);
  }
}

bootstrap();
