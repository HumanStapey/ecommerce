import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../users/user.entity';

export const ROLES_KEY = 'roles';

// Marca una ruta con los roles permitidos. Lo lee RolesGuard.
// Uso: @Roles('admin')
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
