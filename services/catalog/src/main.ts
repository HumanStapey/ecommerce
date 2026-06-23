import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Todas las rutas viven bajo /api
  app.setGlobalPrefix('api');

  // CORS abierto para desarrollo (en producción se restringe al dominio del frontend)
  app.enableCors({ origin: true });

  // Valida los DTO entrantes y descarta campos no declarados
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true }),
  );

  const port = process.env.PORT ?? 3001;
  await app.listen(port, '0.0.0.0');
  console.log(`Catalog service escuchando en http://localhost:${port}/api`);
}
bootstrap();
