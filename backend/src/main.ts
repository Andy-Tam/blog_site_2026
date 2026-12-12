import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import cookieParser from 'cookie-parser';
import env from './library/env.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  app.use(cookieParser());
  app.enableCors({ origin: env.CORS_WHITELIST, credentials: true });
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
