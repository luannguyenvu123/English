import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { mergeProgressPayload, type UserProgressPayload } from './merge.js';

const ROW_ID = 'default';

@Injectable()
export class ProgressService {
  constructor(private readonly prisma: PrismaService) {}

  async get(): Promise<UserProgressPayload | null> {
    const row = await this.prisma.userProgress.findUnique({ where: { id: ROW_ID } });
    return (row?.data as UserProgressPayload | undefined) ?? null;
  }

  async merge(incoming: UserProgressPayload): Promise<UserProgressPayload> {
    if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
      throw new BadRequestException('Payload must be a progress object');
    }

    const existing = await this.prisma.userProgress.findUnique({ where: { id: ROW_ID } });
    const cloud = (existing?.data as UserProgressPayload | undefined) ?? {};
    const merged = mergeProgressPayload(incoming, cloud);

    await this.prisma.userProgress.upsert({
      where: { id: ROW_ID },
      create: { id: ROW_ID, data: merged as object },
      update: { data: merged as object },
    });

    return merged;
  }
}
