import type { FastifyReply, FastifyRequest } from 'fastify';
import { AuthService } from '../services/auth.service';
import { sendSuccess } from '../utils/apiResponse';
import {
  clearRefreshTokenCookie,
  extractRefreshToken,
  setRefreshTokenCookie,
} from '../utils/cookies';
import {
  loginSchema,
  logoutSchema,
  refreshSchema,
  registerSchema,
} from '../validators/auth.schema';

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (request: FastifyRequest, reply: FastifyReply) => {
    const input = registerSchema.parse(request.body);
    const result = await this.authService.register(input);
    return sendSuccess(reply, result, 201);
  };

  login = async (request: FastifyRequest, reply: FastifyReply) => {
    const input = loginSchema.parse(request.body);
    const deviceInfo = request.headers['user-agent'];
    const result = await this.authService.login(input, deviceInfo);

    setRefreshTokenCookie(reply, request, result.refresh_token, input.remember_me);
    return sendSuccess(reply, result, 200);
  };

  refresh = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = refreshSchema.parse(request.body);
    const rawRefreshToken = extractRefreshToken(request, body.refresh_token);
    const deviceInfo = request.headers['user-agent'];
    const result = await this.authService.refresh(rawRefreshToken, deviceInfo);

    setRefreshTokenCookie(reply, request, result.refresh_token, true);
    return sendSuccess(reply, result, 200);
  };

  logout = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = logoutSchema.parse(request.body);
    const rawRefreshToken = extractRefreshToken(request, body.refresh_token);
    const result = await this.authService.logout(rawRefreshToken);

    clearRefreshTokenCookie(reply, request);
    return sendSuccess(reply, result, 200);
  };

  me = async (request: FastifyRequest, reply: FastifyReply) => {
    const broker = this.authService.getMe(request.user!);
    return sendSuccess(reply, broker, 200);
  };
}
