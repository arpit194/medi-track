import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common'
import type { Session, CreateSessionRequest, UpdateSessionRequest } from '@medi-track/types'
import { PrismaService } from '../prisma/prisma.service'

function toSession(record: { id: string; userId: string; name: string; description: string | null; createdAt: Date; updatedAt: Date; _count: { reports: number } }): Session {
  return {
    id: record.id,
    userId: record.userId,
    name: record.name,
    description: record.description,
    reportCount: record._count.reports,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  }
}

@Injectable()
export class SessionsService {
  constructor(private readonly prisma: PrismaService) {}

  async listSessions(userId: string): Promise<Session[]> {
    const records = await this.prisma.session.findMany({
      where: { userId },
      include: { _count: { select: { reports: true } } },
      orderBy: { updatedAt: 'desc' },
    })
    return records.map(toSession)
  }

  async getSession(userId: string, id: string): Promise<Session> {
    const record = await this.prisma.session.findUnique({
      where: { id },
      include: { _count: { select: { reports: true } } },
    })
    if (!record) throw new NotFoundException('Session not found.')
    if (record.userId !== userId) throw new ForbiddenException('You do not have access to this session.')
    return toSession(record)
  }

  async createSession(userId: string, input: CreateSessionRequest): Promise<Session> {
    const record = await this.prisma.session.create({
      data: { userId, name: input.name, description: input.description ?? null },
      include: { _count: { select: { reports: true } } },
    })
    return toSession(record)
  }

  async updateSession(userId: string, id: string, input: UpdateSessionRequest): Promise<Session> {
    const existing = await this.prisma.session.findUnique({ where: { id } })
    if (!existing) throw new NotFoundException('Session not found.')
    if (existing.userId !== userId) throw new ForbiddenException('You do not have access to this session.')
    const record = await this.prisma.session.update({
      where: { id },
      data: { ...(input.name !== undefined && { name: input.name }), ...(input.description !== undefined && { description: input.description }) },
      include: { _count: { select: { reports: true } } },
    })
    return toSession(record)
  }

  async deleteSession(userId: string, id: string): Promise<void> {
    const existing = await this.prisma.session.findUnique({ where: { id } })
    if (!existing) throw new NotFoundException('Session not found.')
    if (existing.userId !== userId) throw new ForbiddenException('You do not have access to this session.')
    await this.prisma.session.delete({ where: { id } })
  }
}
