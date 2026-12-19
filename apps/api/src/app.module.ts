import { Module } from '@nestjs/common';
import { ConfigModule, ConfigType, registerAs } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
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
})
export class AppModule {}
