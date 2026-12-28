// Vercel Serverless Function: khởi tạo NestJS app một lần (warm) và uỷ quyền cho Express handler.
require('reflect-metadata');
const { NestFactory } = require('@nestjs/core');
const { AppModule } = require('../server/dist/app.module');

let appPromise;

async function getApp() {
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

module.exports = async function handler(req, res) {
  const app = await getApp();
  const expressApp = app.getHttpAdapter().getInstance();
  return expressApp(req, res);
};
