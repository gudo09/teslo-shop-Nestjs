import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { getBaseConfig } from './typeorm.config';

const envFile = process.env.NODE_ENV || 'development';

dotenv.config({
  path: `.env.${envFile}`,
});

//configuracion para CLI de typeorm
export const AppDataSource = new DataSource({
  ...getBaseConfig(),

  // 👇 obligatorio para CLI
  entities: ['src/**/*.entity.ts'],
  migrations: ['src/migrations/*.ts'],

  synchronize: false,
});
