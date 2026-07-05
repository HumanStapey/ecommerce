import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

// Roles soportados. 'admin' podrá gestionar el catálogo en un paso futuro;
// 'customer' es el rol por defecto de quien se registra.
export type UserRole = 'admin' | 'customer';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Único: el índice impide registrar dos veces el mismo correo.
  @Column({ unique: true })
  email: string;

  // Hash bcrypt de la contraseña. Nunca se devuelve al cliente.
  @Column({ name: 'password_hash' })
  passwordHash: string;

  @Column()
  name: string;

  @Column({ default: 'customer' })
  role: UserRole;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
