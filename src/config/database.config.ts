import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { getBaseConfig } from '@config/typeorm.config';

//configuracion para el modulo typeorm de nestjs
export default registerAs(
  'database',
  (): TypeOrmModuleOptions => ({ ...getBaseConfig(), autoLoadEntities: true }),
);
