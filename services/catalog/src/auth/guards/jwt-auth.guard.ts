import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Exige un JWT válido. Usa la estrategia 'jwt'.
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
