import { Logger } from '@nestjs/common';
import connectPgSimple from 'connect-pg-simple';
import session from 'express-session';
import type { Pool } from 'pg';

const PostgresSessionStore = connectPgSimple(session);

interface SessionConfig {
  pool: Pool;
  secret: string;
  secure: boolean;
}

export function createPostgresSession({ pool, secret, secure }: SessionConfig) {
  if (Buffer.byteLength(secret) < 32) {
    throw new Error('The session signing secret must be at least 32 bytes');
  }

  const store = new PostgresSessionStore({
    pool,
    tableName: 'http_sessions',
    createTableIfMissing: false,
    errorLog: () => Logger.error('PostgreSQL session store error', 'Session'),
  });
  return {
    store,
    middleware: session({
      store,
      name: 'exam_ranking.sid',
      secret,
      saveUninitialized: false,
      resave: false,
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure,
        maxAge: 8 * 60 * 60 * 1_000,
      },
    }),
  };
}
