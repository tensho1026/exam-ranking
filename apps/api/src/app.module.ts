import { Module } from '@nestjs/common';
import { ConfigModule, ConfigType, registerAs } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { minutes, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule } from 'nestjs-pino';
import type { SerializedRequest, SerializedResponse } from 'pino';
import { DataSource } from 'typeorm';
import { readEnvironment, rootEnvPath } from './config/environment';
import { databaseOptions } from './database/options';
import { HealthModule } from './modules/health/health.module';

export const environment = registerAs('environment', () => readEnvironment());

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: rootEnvPath,
      load: [environment],
    }),
    LoggerModule.forRootAsync({
      inject: [environment.KEY],
      useFactory: ({ logLevel }: ConfigType<typeof environment>) => ({
        pinoHttp: {
          level: logLevel,
          serializers: {
            req: ({ id, method, url }: SerializedRequest) => ({
              id,
              method,
              path: url?.split('?', 1)[0],
            }),
            res: ({ statusCode }: SerializedResponse) => ({ statusCode }),
          },
        },
      }),
    }),
    ThrottlerModule.forRoot([{ ttl: minutes(1), limit: 120 }]),
    TypeOrmModule.forRootAsync({
      inject: [environment.KEY],
      useFactory: (config: ConfigType<typeof environment>) => {
        const options = databaseOptions(config);
        return {
          ...options,
          extra: {
            ...options.extra,
            statement_timeout: 5_000,
            query_timeout: 6_000,
          },
          retryAttempts: 1,
        };
      },
      dataSourceFactory: async (options) => {
        if (!options) throw new Error('Database options are missing');
        try {
          return await new DataSource(options).initialize();
        } catch {
          throw new Error('PostgreSQL connection failed');
        }
      },
    }),
    HealthModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
