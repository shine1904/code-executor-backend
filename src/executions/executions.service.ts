import { 
  Injectable, 
  NotFoundException, 
  BadRequestException  
} from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ExecutionsService {
  constructor(
    @InjectQueue('code-execution') private executionQueue: Queue,
    private prisma: PrismaService,
  ) {}

  async runCode(sessionId: string) {
    // 1. Kiểm tra session tồn tại
    const session = await this.prisma.codeSession.findUnique({ 
      where: { id: sessionId } 
    });
    if (!session) throw new NotFoundException('Session not found');

    // 2. SAFETY: Chống lạm dụng thực thi (Repeated execution abuse)
    // Kiểm tra xem session này có job nào đang đợi (QUEUED) hoặc đang chạy (RUNNING) không
    const activeExecution = await this.prisma.execution.findFirst({
      where: {
        sessionId,
        status: { in: ['QUEUED', 'RUNNING'] },
      },
    });

    if (activeExecution) {
      throw new BadRequestException(
        `A code execution is already in progress (Status: ${activeExecution.status}). Please wait.`,
      );
    }

    // 3. LOG LIFECYCLE: Tạo bản ghi thực thi với trạng thái QUEUED
    // Ghi lại mốc thời gian bắt đầu vào hàng đợi (queuedAt)
    const execution = await this.prisma.execution.create({
      data: { 
        sessionId, 
        status: 'QUEUED',
        queuedAt: new Date(), 
      },
    });

    // 4. Đẩy vào hàng đợi Redis để Worker xử lý ngầm
    await this.executionQueue.add('execute-job', {
      executionId: execution.id,
      code: session.sourceCode,
      language: session.language,
    });

    return { 
      execution_id: execution.id, 
      status: 'QUEUED' 
    };
  }

  // Hàm lấy trạng thái và kết quả thực thi
  async getStatus(id: string) {
    const result = await this.prisma.execution.findUnique({ 
      where: { id } 
    });
    
    if (!result) throw new NotFoundException('Execution not found');
    return result;
  }
}