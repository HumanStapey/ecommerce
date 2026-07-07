import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './users/user.entity';

// Crea el usuario admin inicial a partir de variables de entorno.
// El endpoint /auth/register solo crea 'customer', así que este es el único
// camino para tener un admin. Idempotente: no duplica si ya existe.
async function run() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.error('Define ADMIN_EMAIL y ADMIN_PASSWORD en el entorno.');
    process.exit(1);
  }

  const dataSource = new DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    entities: [User],
    synchronize: true,
    ssl:
      process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  });

  await dataSource.initialize();
  const repo = dataSource.getRepository(User);

  const existing = await repo.findOne({ where: { email } });
  if (existing) {
    console.log(`Seed omitido: el admin ${email} ya existe.`);
    await dataSource.destroy();
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await repo.save(
    repo.create({ email, passwordHash, name: 'Administrador', role: 'admin' }),
  );
  console.log(`Admin creado: ${email}`);
  await dataSource.destroy();
}

run().catch((err) => {
  console.error('Error en seed-admin:', err);
  process.exit(1);
});
