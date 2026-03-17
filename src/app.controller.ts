import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get('health')
  health() {
    return {
      ok: true,
      service: 'saas-quill-api',
      status: 'running',
      timestamp: new Date().toISOString(),
    };
  }
}

