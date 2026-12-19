import 'reflect-metadata';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { apiPrefix, createOpenApiDocument } from './common/http';

async function generateOpenApi() {
  // Preview discovers controllers and Swagger metadata without starting providers.
  const app = await NestFactory.create(AppModule, {
    preview: true,
    logger: false,
  });
  try {
    app.setGlobalPrefix(apiPrefix);
    const document = createOpenApiDocument(app);
    const output = resolve(
      __dirname,
      '../../../packages/api-client/openapi.json',
    );
    await writeFile(output, JSON.stringify(document, null, 2) + '\n');
  } finally {
    await app.close();
  }
}

void generateOpenApi().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
