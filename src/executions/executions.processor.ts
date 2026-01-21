import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { exec } from 'child_process';
import { PrismaService } from '../prisma/prisma.service';

@Processor('code-execution')
export class ExecutionsProcessor extends WorkerHost {
  constructor(private prisma: PrismaService) {
    super();
  }

  async process(job: Job<any>): Promise<any> {
    const { executionId, code } = job.data;
    const startTime = Date.now();

    // 1. LOG LIFECYCLE: Chuyển sang RUNNING & Track startedAt
    await this.prisma.execution.update({
      where: { id: executionId },
      data: { 
        status: 'RUNNING',
        startedAt: new Date() 
      },
    });

    return new Promise((resolve) => {
      // 2. SAFETY: Chống Infinite loops (5s) & Excessive resources (5MB buffer)
      const execOptions = { 
        timeout: 5000, 
        maxBuffer: 1024 * 1024 * 5 
      };

      exec(`python3 -c "${code.replace(/"/g, '\\"')}"`, execOptions, async (error, stdout, stderr) => {
        // 3. LOG LIFECYCLE: Phân loại COMPLETED / FAILED / TIMEOUT
        let status = 'COMPLETED';
        if (error) {
          status = error.killed ? 'TIMEOUT' : 'FAILED';
        }

        const executionTime = Date.now() - startTime;

        // 4. PERSISTENCE: Cập nhật kết quả và finishedAt
        await this.prisma.execution.update({
          where: { id: executionId },
          data: {
            status,
            stdout: stdout?.trim() || '',
            stderr: stderr?.trim() || error?.message || '',
            executionTime,
            finishedAt: new Date(),
          },
        });
        resolve(true);
      });
    });
  }
}