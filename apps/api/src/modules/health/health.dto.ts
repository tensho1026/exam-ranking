import { ApiProperty } from '@nestjs/swagger';

export class LivenessDto {
  @ApiProperty({ type: String, enum: ['up'] })
  app!: 'up';
}

export class HealthDto extends LivenessDto {
  @ApiProperty({ type: String, enum: ['ok', 'degraded'] })
  status!: 'ok' | 'degraded';

  @ApiProperty({ type: String, enum: ['up', 'down'] })
  database!: 'up' | 'down';
}
