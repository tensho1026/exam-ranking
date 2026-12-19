import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
} from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import type { Response } from 'express';
import { HealthDto, LivenessDto } from './health.dto';
import { HealthService } from './health.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly health: HealthService) {}

  @Get('live')
  @SkipThrottle()
  @ApiOkResponse({ type: LivenessDto })
  live(): LivenessDto {
    return { app: 'up' };
  }

  @Get()
  @ApiOkResponse({ type: HealthDto })
  @ApiServiceUnavailableResponse({ type: HealthDto })
  @ApiTooManyRequestsResponse({
    description: 'Request limit exceeded',
    schema: {
      type: 'object',
      required: ['statusCode', 'message'],
      properties: {
        statusCode: { type: 'integer', enum: [429] },
        message: { type: 'string' },
      },
    },
  })
  async check(
    @Res({ passthrough: true }) response: Response,
  ): Promise<HealthDto> {
    const health = await this.health.check();
    if (health.database === 'down') {
      response.status(HttpStatus.SERVICE_UNAVAILABLE);
    }
    return health;
  }
}
