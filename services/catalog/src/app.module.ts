import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductsModule } from './products/products.module';
import { AuthModule } from './auth/auth.module';
import { HealthController } from './health/health.controller';
import { Product } from './products/product.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      entities: [Product],
      // synchronize crea/actualiza tablas automáticamente. En dev va solo;
      // en producción se activa a propósito con DB_SYNCHRONIZE=true (p. ej.
      // el primer deploy contra Supabase) y luego se puede apagar.
      synchronize:
        process.env.DB_SYNCHRONIZE === 'true' ||
        process.env.NODE_ENV !== 'production',
      // Supabase (y la mayoría de Postgres gestionados) exige SSL.
      ssl:
        process.env.DB_SSL === 'true'
          ? { rejectUnauthorized: false }
          : false,
    }),
    ProductsModule,
    AuthModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
