import { plainToInstance, Transform } from 'class-transformer';
import { IsIn, IsInt, IsString, Max, Min, validateSync } from 'class-validator';
import { resolve } from 'node:path';

export const rootEnvPath = resolve(__dirname, '../../../../.env');

const logLevels = [
  'fatal',
  'error',
  'warn',
  'info',
  'debug',
  'trace',
  'silent',
] as const;

class Environment {
  @IsIn(logLevels)
  LOG_LEVEL: (typeof logLevels)[number] = 'info';

  @IsIn(['development', 'production', 'test'])
  NODE_ENV: 'development' | 'production' | 'test' = 'development';

  @Transform(({ value }: { value: string | undefined }) =>
    value?.trim() ? Number(value) : NaN,
  )
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT = 3000;

  @IsString()
  DATABASE_URL!: string;

  @IsIn(['disable', 'verify-full'])
  DATABASE_SSL_MODE?: 'disable' | 'verify-full';

  @IsString()
  CORS_ORIGINS = 'http://localhost:5173';
}

function parseDatabaseUrl(value: string): URL {
  try {
    const url = new URL(value);
    if (
      ['postgres:', 'postgresql:'].includes(url.protocol) &&
      url.hostname &&
      url.pathname.length > 1
    ) {
      return url;
    }
  } catch {
    // Report the variable name without exposing connection credentials.
  }
  throw new Error('DATABASE_URL must be a PostgreSQL connection URL');
}

function parseOrigins(value: string): string[] {
  const origins = value.split(',').map((origin) => origin.trim());
  for (const origin of origins) {
    try {
      const url = new URL(origin);
      if (['http:', 'https:'].includes(url.protocol) && url.origin === origin) {
        continue;
      }
    } catch {
      // Use the same error for an invalid URL and a URL with a path.
    }
    throw new Error(
      'CORS_ORIGINS must contain comma-separated HTTP(S) origins',
    );
  }
  return origins;
}

export function readEnvironment(source: NodeJS.ProcessEnv = process.env) {
  const {
    NODE_ENV,
    LOG_LEVEL,
    PORT,
    DATABASE_URL,
    DATABASE_SSL_MODE,
    CORS_ORIGINS,
  } = source;
  const variables = {
    NODE_ENV: NODE_ENV ?? 'development',
    LOG_LEVEL: LOG_LEVEL ?? 'info',
    PORT: PORT ?? '3000',
    DATABASE_URL,
    DATABASE_SSL_MODE:
      DATABASE_SSL_MODE ??
      (NODE_ENV === 'production' ? 'verify-full' : 'disable'),
    CORS_ORIGINS: CORS_ORIGINS ?? 'http://localhost:5173',
  };
  const env = plainToInstance(Environment, variables);
  const errors = validateSync(env, {
    validationError: { target: false, value: false },
  });
  if (errors.length) {
    throw new Error(
      `Invalid environment variables: ${errors.map(({ property }) => property).join(', ')}`,
    );
  }

  return {
    port: env.PORT,
    logLevel: env.LOG_LEVEL,
    databaseUrl: parseDatabaseUrl(env.DATABASE_URL),
    databaseTls: env.DATABASE_SSL_MODE === 'verify-full',
    corsOrigins: parseOrigins(env.CORS_ORIGINS),
  };
}
