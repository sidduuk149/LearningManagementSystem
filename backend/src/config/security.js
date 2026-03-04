const env = require('./env');

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  domain: env.COOKIE.DOMAIN,
  maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
};

const corsOptions = {
  origin: env.CORS.ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

module.exports = {
  cookieOptions,
  corsOptions
};
