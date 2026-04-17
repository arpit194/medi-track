import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, HttpCode, HttpStatus } from '@nestjs/common'
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger'
import { SessionsService } from './sessions.service'
import { JwtAuthGuard } from '../auth/guards/jwt.guard'
import { CurrentUser } from '../auth/decorators/current-user.decorator'
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe'
import { CreateSessionDto } from './dto/create-session.dto'
import { UpdateSessionDto } from './dto/update-session.dto'
import type { JwtPayload } from '../common/types/jwt'
import type { CreateSessionRequest, UpdateSessionRequest } from '@medi-track/types'

@ApiTags('sessions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('sessions')
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Get()
  listSessions(@CurrentUser() user: JwtPayload) {
    return this.sessionsService.listSessions(user.sub)
  }

  @Get(':id')
  getSession(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.sessionsService.getSession(user.sub, id)
  }

  @Post()
  createSession(
    @CurrentUser() user: JwtPayload,
    @Body(new ZodValidationPipe(CreateSessionDto)) body: CreateSessionRequest,
  ) {
    return this.sessionsService.createSession(user.sub, body)
  }

  @Patch(':id')
  updateSession(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateSessionDto)) body: UpdateSessionRequest,
  ) {
    return this.sessionsService.updateSession(user.sub, id, body)
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteSession(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.sessionsService.deleteSession(user.sub, id)
  }
}
