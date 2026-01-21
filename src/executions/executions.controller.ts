import { Controller, Get, Param, Post } from '@nestjs/common';
import { ExecutionsService } from './executions.service';

@Controller()
export class ExecutionsController {
  constructor(private readonly executionsService: ExecutionsService) {}

  @Post('code-sessions/:session_id/run') // POST /run
  run(@Param('session_id') sessionId: string) {
    return this.executionsService.runCode(sessionId);
  }

  @Get('executions/:execution_id') // GET status
  getStatus(@Param('execution_id') id: string) {
    return this.executionsService.getStatus(id);
  }
}