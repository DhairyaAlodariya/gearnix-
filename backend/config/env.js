import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '..', '.env') });

export function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function assertProductionConfig() {
  if (process.env.NODE_ENV !== 'production') return;

  const jwtSecret = requireEnv('JWT_SECRET');
  const adminPassword = requireEnv('ADMIN_PASSWORD');
  if (jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters in production.');
  }
  if (adminPassword.length < 12 || /^admin123$/i.test(adminPassword)) {
    throw new Error('ADMIN_PASSWORD must be a strong, non-default password in production.');
  }
}
