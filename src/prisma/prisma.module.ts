import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global() // Đặt Global để các module khác không cần import lại
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}