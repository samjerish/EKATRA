import { createApp } from './app.js';
import { connectDatabase, isUsingMemoryDb } from './config/db.js';
import { env } from './config/env.js';
import { GovernmentDocument } from './models/GovernmentDocument.js';
import { seedDatabase } from './seed/seed.js';

async function bootstrap() {
  await connectDatabase();

  // Auto-seed on fresh empty database (especially handy in zero-config memory DB mode)
  const existingDocs = await GovernmentDocument.countDocuments();
  if (existingDocs === 0) {
    console.log(
      `[SEED] Empty database detected (${isUsingMemoryDb() ? 'memory' : 'mongodb'}). Seeding initial catalog & accounts...`,
    );
    await seedDatabase({ quiet: false });
  }

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[API] EKATRA server listening on http://localhost:${env.port}`);
    console.log(`[API] Allowed CORS origin: ${env.clientUrl}`);
    console.log(`[API] Private storage driver: ${env.storageDriver}`);
  });
}

bootstrap().catch((err) => {
  console.error('[FATAL] Failed to start EKATRA server:', err);
  process.exit(1);
});
