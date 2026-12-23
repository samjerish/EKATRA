import bcrypt from 'bcryptjs';
import { AdminUser } from './models/AdminUser.js';
import { env } from './config/env.js';

export async function seedAdminAccounts(): Promise<void> {
  const username = env.seedAdminUsername.toLowerCase();
  const passwordHash = await bcrypt.hash(env.seedAdminPassword, 12);
  const existing = await AdminUser.findOne({ username });

  if (!existing) {
    await AdminUser.create({
      username,
      passwordHash,
      role: 'super_admin',
      mfaEnabled: false,
    });
    console.log(`[ADMIN-SEED] Seeded isolated admin account "${username}".`);
  } else {
    existing.passwordHash = passwordHash;
    await existing.save();
  }
}
