import { Controller, Get, Post, Query, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common'
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger'
import { z } from 'zod'
import { ComparisonService } from './comparison.service'
import { JwtAuthGuard } from '../auth/guards/jwt.guard'
import { CurrentUser } from '../auth/decorators/current-user.decorator'
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe'
import type { JwtPayload } from '../common/types/jwt'

const CompareDto = z.object({
  reportAId: z.string().uuid(),
  reportBId: z.string().uuid(),
})

const CompareQueryDto = z.object({
  a: z.string().uuid(),
  b: z.string().uuid(),
})

@ApiTags('comparison')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports/compare')
export class ComparisonController {
  constructor(private readonly comparisonService: ComparisonService) {}

  @Get()
  async getComparison(
    @CurrentUser() user: JwtPayload,
    @Query(new ZodValidationPipe(CompareQueryDto)) query: { a: string; b: string },
  ) {
    return this.comparisonService.getComparison(user.sub, query.a, query.b)
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  triggerComparison(
    @CurrentUser() user: JwtPayload,
    @Body(new ZodValidationPipe(CompareDto)) body: { reportAId: string; reportBId: string },
  ) {
    return this.comparisonService.triggerComparison(user.sub, body.reportAId, body.reportBId)
  }
}
