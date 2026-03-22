// Arquivo: src/lib/db.ts
import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as schema from '../db/schema';

type Database = ReturnType<typeof drizzle<typeof schema>>;

let database: Database | null = null;

function getDatabase(): Database {
  if (database) {
    return database;
  }

  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;

  if (!url) {
    throw new Error("Missing TURSO_DATABASE_URL");
  }

  database = drizzle(
    createClient({
      url,
      authToken,
    }),
    { schema }
  );

  return database;
}

export const db = new Proxy({} as Database, {
  get(_target, prop, receiver) {
    return Reflect.get(getDatabase(), prop, receiver);
  },
});
