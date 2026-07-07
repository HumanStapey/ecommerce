import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Product } from './product.entity';

const sampleProducts: Partial<Product>[] = [
  {
    name: 'Polera boxy fit negra',
    description: 'Polera cool.',
    priceCents: 35000,
    currency: 'CLP',
    stock: 25,
    imageUrl: '/products/boxy-t.jpeg',
  },
  {
    name: 'Gorro custom',
    description: 'Gorro cool.',
    priceCents: 25900,
    currency: 'CLP',
    stock: 12,
    imageUrl: '/products/hat.jpeg',
  },
  {
    name: 'Polera Boxy Fit almas gemelas',
    description: 'Polera cool.',
    priceCents: 24900,
    currency: 'CLP',
    stock: 0,
    imageUrl: '/products/boxy-t-2.jpeg',
  },
  {
    name: 'Pantalones baggy',
    description: 'Pantalones cool.',
    priceCents: 45900,
    currency: 'CLP',
    stock: 40,
    imageUrl: '/products/pants.jpeg',
  },
  {
    name: 'Nike hoodie custom',
    description: 'Hoodie cool.',
    priceCents: 80900,
    currency: 'CLP',
    stock: 40,
    imageUrl: '/products/nike-hoodie.jpeg',
  },
];

async function run() {
  const dataSource = new DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    entities: [Product],
    synchronize: true,
    ssl:
      process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  });

  await dataSource.initialize();
  const repo = dataSource.getRepository(Product);

  const count = await repo.count();
  if (count > 0) {
    console.log(`Seed omitido: ya existen ${count} productos.`);
    await dataSource.destroy();
    return;
  }

  await repo.save(sampleProducts.map((p) => repo.create(p)));
  console.log(`Seed completado: ${sampleProducts.length} productos creados.`);
  await dataSource.destroy();
}

run().catch((err) => {
  console.error('Error en el seed:', err);
  process.exit(1);
});
