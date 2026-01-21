import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SessionsService {
  constructor(private prisma: PrismaService) {}

  // POST /code-sessions: Tạo phiên mới [cite: 142-144]
  async create(language: string, templateCode: string = '') {
    return this.prisma.codeSession.create({
      data: {
        language,
        sourceCode: templateCode,
      },
      select: { id: true, status: true },
    });
  }

  // PATCH /code-sessions/{id}: Autosave [cite: 150-152]
  async updateCode(id: string, code: string) {
    try {
      return await this.prisma.codeSession.update({
        where: { id },
        data: { sourceCode: code },
        select: { id: true, status: true },
      });
    } catch (e) {
      throw new NotFoundException('Session not found');
    }
  }
}