import { NestFactory } from '@nestjs/core';
import { AppModule } from '@src/app.module';
import { Logger, ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        exposeUnsetFields: false, // evita que el undefined elimine los campos opcionales del patch
        enableImplicitConversion: true,
      },
      transform: true,
    }),
  );

  const port = process.env.PORT ?? 3002;
  await app.listen(port); // va siempre despues de configurar todos los middlewares

  logger.log(`NODE_ENV: ${process.env.NODE_ENV}`);
  logger.log(`Server started on port ${port}`);
}
bootstrap();
