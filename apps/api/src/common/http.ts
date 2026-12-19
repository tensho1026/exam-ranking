import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { HttpExceptionFilter } from './http-exception.filter';

export const apiPrefix = 'api';

export function configureHttp(app: INestApplication, origins: string[]) {
  app.setGlobalPrefix(apiPrefix);
  app.enableCors({ origin: origins });
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      validationError: { target: false, value: false },
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());
}

export function createOpenApiDocument(app: INestApplication) {
  const options = new DocumentBuilder()
    .setTitle('Exam Ranking API')
    .setVersion('0.1.0')
    .build();
  return SwaggerModule.createDocument(app, options);
}
