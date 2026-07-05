import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// Lo que JwtStrategy.validate() deja en request.user.
export interface AuthUser {
  userId: string;
  email: string;
  role: string;
}

// Azúcar sintáctico para leer el usuario autenticado en un controller:
//   me(@CurrentUser() user: AuthUser) { ... }
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
