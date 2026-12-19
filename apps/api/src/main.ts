import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';
import { Logger as PinoLogger } from 'nestjs-pino';
import { AppModule, environment } from './app.module';
import { configureHttp, createOpenApiDocument } from './common/http';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(PinoLogger));
  const config = app.get<ConfigType<typeof environment>>(environment.KEY);
  configureHttp(app, config.corsOrigins);
  SwaggerModule.setup('api/docs', app, () => createOpenApiDocument(app));
  app.enableShutdownHooks();
  await app.listen(config.port, '0.0.0.0');
}

void bootstrap().catch(() => {
  Logger.error('API startup failed');
  process.exitCode = 1;
});
