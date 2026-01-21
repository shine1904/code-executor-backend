import { Body, Controller, Param, Patch, Post } from '@nestjs/common';
import { SessionsService } from './sessions.service';

@Controller('code-sessions')
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Post() // [cite: 142]
  create(@Body() body: { language: string; template_code?: string }) {
    return this.sessionsService.create(body.language, body.template_code);
  }

  @Patch(':session_id') // [cite: 150]
  autosave(
    @Param('session_id') id: string,
    @Body() body: { source_code: string },
  ) {
    return this.sessionsService.updateCode(id, body.source_code);
  }
}