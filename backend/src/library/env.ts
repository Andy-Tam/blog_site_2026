import * as dotenv from 'dotenv';
dotenv.config();

export default {
  DB_TYPE: process.env['DB_TYPE'],
  DB_HOST: process.env['DB_HOST'],
  DB_PORT: parseInt(process.env['DB_PORT'] || '5432'),
  DB_USER: process.env['DB_USER'],
  DB_PASSWORD: process.env['DB_PASSWORD'],
  DB_DATABASE: process.env['DB_DATABASE'],


  JWT_SECRET: process.env['JWT_SECRET'] ?? '',
  USER_PASSWORD_HASH_ROUND: process.env['USER_PASSWORD_HASH_ROUND'] ?? 10,

  CORS_WHITELIST: process.env['CORS_WHITELIST']
};
