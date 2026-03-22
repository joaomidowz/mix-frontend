import { config } from 'dotenv';

// Garante que o .env.local seja lido
config({ path: '.env.local' });

import { defineConfig } from 'drizzle-kit';

const url = process.env.TURSO_DATABASE_URL!;
const authToken = process.env.TURSO_AUTH_TOKEN;

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: url.startsWith('file:') ? 'sqlite' : 'turso',
  dbCredentials: {
    url,
    ...(url.startsWith('file:') ? {} : { authToken }),
  },
});
