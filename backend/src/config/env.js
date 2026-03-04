require('dotenv').config();

module.exports = {
  PORT: process.env.PORT || 5000,
  
  DB: {
    HOST: process.env.DB_HOST,
    PORT: process.env.DB_PORT,
    NAME: process.env.DB_NAME,
    USER: process.env.DB_USER,
    PASSWORD: process.env.DB_PASSWORD,
    SSL: process.env.DB_SSL === 'true'
  },
  
  JWT: {
    ACCESS_SECRET: process.env.JWT_ACCESS_SECRET,
    REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
    ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '30d'
  },
  
  CORS: {
    ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173'
  },
  
  COOKIE: {
    DOMAIN: process.env.COOKIE_DOMAIN || 'localhost'
  }
};
