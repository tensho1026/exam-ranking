import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { DataSource } from 'typeorm';
import { readEnvironment, rootEnvPath } from '../config/environment';
import { databaseOptions } from './options';

if (existsSync(rootEnvPath)) {
  process.loadEnvFile(rootEnvPath);
}

export default new DataSource(databaseOptions(readEnvironment()));
