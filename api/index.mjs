// Vercel Serverless Function: khởi tạo NestJS app một lần (warm) và uỷ quyền cho Express handler.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

let bootError = null;
let NestFactory;
let AppModule;
try {
  require('reflect-metadata');
  NestFactory = require('@nestjs/core').NestFactory;
  AppModule = require('../server/dist/app.module.js').AppModule;
} catch (error) {
  bootError = error;
}

let appPromise;

async function getApp() {
  if (bootError) throw bootError;
  if (!appPromise) {
    appPromise = NestFactory.create(AppModule, { logger: ['error', 'warn'] })
      .then(async (app) => {
        await app.init();
        return app;
      })
      .catch((error) => {
        appPromise = undefined;
        throw error;
      });
  }
  return appPromise;
}

export default async function handler(req, res) {
  try {
    const app = await getApp();
    const expressApp = app.getHttpAdapter().getInstance();
    return expressApp(req, res);
  } catch (error) {
    res.statusCode = 500;
    res.setHeader('content-type', 'application/json');
    res.end(
      JSON.stringify({
        error: String(error?.message || error),
        stack: String(error?.stack || '').slice(0, 2000),
      }),
    );
  }
}
