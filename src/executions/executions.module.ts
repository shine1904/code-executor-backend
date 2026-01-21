import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ExecutionsController } from './executions.controller';
import { ExecutionsService } from './executions.service';
import { ExecutionsProcessor } from './executions.processor';

@Module({
  imports: [
    // Đăng ký hàng đợi tên là 'code-execution'
    BullModule.registerQueue({
      name: 'code-execution',
    }),
  ],
  controllers: [ExecutionsController],
  providers: [ExecutionsService,ExecutionsProcessor],
})
export class ExecutionsModule {}