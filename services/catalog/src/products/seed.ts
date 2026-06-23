import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Product } from './product.entity';

const sampleProducts: Partial<Product>[] = [
  {
    name: 'Lentes de sol aviador',
    description: 'Montura metálica dorada con lentes polarizados.',
    priceCents: 2990000,
    currency: 'CLP',
    stock: 25,
    imageUrl: 'https://picsum.photos/seed/aviador/600/400',
  },
  {
    name: 'Lentes ópticos redondos',
    description: 'Marco de acetato negro, estilo retro.',
    priceCents: 3490000,
    currency: 'CLP',
    stock: 12,
    imageUrl: 'https://picsum.photos/seed/redondos/600/400',
  },
  {
    name: 'Lentes deportivos',
    description: 'Diseño envolvente, livianos y resistentes.',
    priceCents: 2490000,
    currency: 'CLP',
    stock: 0,
    imageUrl: 'https://picsum.photos/seed/deportivos/600/400',
  },
  {
    name: 'Lentes de lectura +1.5',
    description: 'Bisagras flexibles, incluye estuche.',
    priceCents: 1290000,
    currency: 'CLP',
    stock: 40,
    imageUrl: 'https://picsum.photos/seed/lectura/600/400',
  },
];

async function run() {
  const dataSource = new DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    entities: [Product],
    synchronize: true,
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
