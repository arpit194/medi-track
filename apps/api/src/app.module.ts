import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { AuthModule } from './auth/auth.module'
import { UsersModule } from './users/users.module'
import { ReportsModule } from './reports/reports.module'
import { SessionsModule } from './sessions/sessions.module'
import { ShareModule } from './share/share.module'
import { PrismaModule } from './prisma/prisma.module'
import { ExtractionModule } from './extraction/extraction.module'
import { ComparisonModule } from './comparison/comparison.module'
import { HealthController } from './health.controller'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ComparisonModule,
    ReportsModule,
    SessionsModule,
    ShareModule,
    ExtractionModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
