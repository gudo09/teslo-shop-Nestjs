import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EnvConfiguration } from './config/env.config';
import { ProductsModule } from './products/products.module';
import { CommonModule } from './common/common.module';
import { SeedModule } from './seed/seed.module';
import databaseConfig from './config/database.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath:
        process.env.NODE_ENV === 'development'
          ? '.env.development'
          : '.env.prod',
      load: [EnvConfiguration, databaseConfig],
    }),
    TypeOrmModule.forRootAsync(databaseConfig.asProvider()),
    ProductsModule,
    CommonModule,
    SeedModule,
  ],
})
export class AppModule {}
