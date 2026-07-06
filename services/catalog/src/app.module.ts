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
      // synchronize crea/actualiza tablas automáticamente. Cómodo en
      // desarrollo, pero en producción se usa migraciones en su lugar.
      synchronize: process.env.NODE_ENV !== 'production',
    }),
    ProductsModule,
    AuthModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
