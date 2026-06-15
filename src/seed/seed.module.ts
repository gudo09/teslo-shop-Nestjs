import { Module } from '@nestjs/common';
import { SeedService } from '@seed/seed.service';
import { SeedController } from '@seed/seed.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductsModule } from '@products/products.module';

@Module({
  controllers: [SeedController],
  providers: [SeedService],
  imports: [ProductsModule, TypeOrmModule],
})
export class SeedModule {}
