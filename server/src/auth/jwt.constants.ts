export const jwtConstants = {
  secret: process.env.JWT_SECRET || (() => { throw new Error('JWT_SECRET environment variable is required'); })(),
  expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  sessionExpiresIn: process.env.JWT_SESSION_EXPIRES_IN || '5m',
};
