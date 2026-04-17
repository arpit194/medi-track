import {
  Controller,
  Get,
  Post,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common'
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger'
import { ExtractionService } from './extraction.service'
import { JwtAuthGuard } from '../auth/guards/jwt.guard'
import { CurrentUser } from '../auth/decorators/current-user.decorator'
import type { JwtPayload } from '../common/types/jwt'

@ApiTags('extraction')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports/:reportId/extraction')
export class ExtractionController {
  constructor(private readonly extractionService: ExtractionService) {}

  @Get()
  async getExtraction(
    @CurrentUser() user: JwtPayload,
    @Param('reportId') reportId: string,
  ) {
    return this.extractionService.getExtraction(user.sub, reportId)
  }

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  async triggerExtraction(
    @CurrentUser() user: JwtPayload,
    @Param('reportId') reportId: string,
  ) {
    await this.extractionService.assertReportAccess(user.sub, reportId)
    await this.extractionService.triggerExtraction(reportId, true)
    return { message: 'Extraction started.' }
  }
}
