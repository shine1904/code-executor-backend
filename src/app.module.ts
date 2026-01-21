import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { PrismaModule } from './prisma/prisma.module';
import { SessionsModule } from './sessions/sessions.module';
import { ExecutionsModule } from './executions/executions.module';

@Module({
  imports: [
    // 1. Kết nối Redis cho BullMQ (Sử dụng biến môi trường từ Docker)
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      },
    }),

    // 2. Import module Database dùng chung
    PrismaModule,

    // 3. Import các module nghiệp vụ
    SessionsModule,
    ExecutionsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}