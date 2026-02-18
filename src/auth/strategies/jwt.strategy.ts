import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

export interface JwtPayload {
  sub: string;
  email?: string;
  guest?: boolean;
  purpose?: string;
  movieId?: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') ?? 'default-secret',
    });
  }

  async validate(payload: JwtPayload) {
    if (payload.purpose === 'playback' && payload.movieId) {
      return { playback: true, movieId: payload.movieId, sub: payload.sub };
    }
    if (payload.guest === true) {
      return { guestSessionId: payload.sub, guest: true, permissionCodes: [] as string[] };
    }
    const user = await this.authService.validateUserById(payload.sub);
    if (!user) {
      throw new UnauthorizedException();
    }
    const permissions =
      (user.role as { permissions?: { code: string }[] } | undefined)?.permissions ?? [];
    const permissionCodes = permissions.map((p) => p.code);
    return { ...user, permissionCodes };
  }
}
