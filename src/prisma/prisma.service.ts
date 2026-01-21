import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    // Thêm "as any" nếu VS Code vẫn báo lỗi type để có thể tiếp tục làm việc
    await (this as any).$connect();
  }
}