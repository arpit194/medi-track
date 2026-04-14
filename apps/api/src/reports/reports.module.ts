import { Module } from '@nestjs/common'
import { ReportsController } from './reports.controller'
import { ReportsService } from './reports.service'
import { ExtractionModule } from '../extraction/extraction.module'

@Module({
  imports: [ExtractionModule],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
