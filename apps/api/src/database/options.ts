import { join } from 'node:path';
import type { DataSourceOptions } from 'typeorm';
import type { readEnvironment } from '../config/environment';

export function databaseOptions({
  databaseUrl,
  databaseTls,
}: ReturnType<typeof readEnvironment>): DataSourceOptions {
  const url = new URL(databaseUrl);
  for (const name of [...url.searchParams.keys()]) {
    if (name.toLowerCase().startsWith('ssl')) {
      url.searchParams.delete(name);
    }
  }

  return {
    type: 'postgres',
    url: url.toString(),
    ssl: databaseTls ? { rejectUnauthorized: true } : false,
    synchronize: false,
    migrations: [join(__dirname, 'migrations', '*.js')],
    connectTimeoutMS: 3_000,
    extra: {
      enableChannelBinding:
        url.searchParams.get('channel_binding') === 'require',
    },
  };
}
