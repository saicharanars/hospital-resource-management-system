import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';
const databaseUrl = process.env.AUTH_DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL environment variable is not defined');
}

export default defineConfig({
  out: './apps/auth-service/migrations',
  schema: './apps/auth-service/src/database/schema.ts',
  dialect: 'postgresql',
  dbCredentials: {
    url: databaseUrl
  },
});
