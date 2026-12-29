import { Body, Controller, Get, Post, Put } from '@nestjs/common';
import { ProgressService } from './progress.service.js';
import type { UserProgressPayload } from './merge.js';

@Controller('api/v1/progress')
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Get()
  async get() {
    return { data: await this.progressService.get() };
  }

  @Post('merge')
  async merge(@Body() body: UserProgressPayload) {
    return { data: await this.progressService.merge(body) };
  }

  @Put()
  async upsert(@Body() body: UserProgressPayload) {
    return { data: await this.progressService.merge(body) };
  }
}
