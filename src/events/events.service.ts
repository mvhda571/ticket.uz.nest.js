import { Injectable, NotFoundException } from '@nestjs/common';
import { Category, SeatStatus } from '../prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

  async findAll(category?: string, search?: string) {
    const where: Record<string, unknown> = {};
    if (category && category !== 'ALL') where.category = category as Category;
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { venue: { contains: search } },
      ];
    }
    return this.prisma.event.findMany({
      where,
      orderBy: { date: 'asc' },
      include: {
        _count: { select: { seats: { where: { status: SeatStatus.AVAILABLE } } } },
      },
    });
  }

  async findOne(id: string) {
    const event = await this.prisma.event.findUnique({
      where: { id },
      include: { seats: { orderBy: [{ row: 'asc' }, { number: 'asc' }] } },
    });
    if (!event) throw new NotFoundException('Tadbir topilmadi');
    await this.releaseExpiredLocks(id);
    const seats = await this.prisma.seat.findMany({
      where: { eventId: id },
      orderBy: [{ row: 'asc' }, { number: 'asc' }],
    });
    return { ...event, seats };
  }

  async create(data: {
    title: string;
    description: string;
    category: Category;
    imageUrl: string;
    date: string;
    venue: string;
    price: number;
    rows: number;
    seatsPerRow: number;
  }) {
    const event = await this.prisma.event.create({
      data: {
        title: data.title,
        description: data.description || '',
        category: data.category,
        imageUrl: data.imageUrl,
        date: new Date(data.date),
        venue: data.venue,
        price: data.price,
        rows: data.rows,
        seatsPerRow: data.seatsPerRow,
      },
    });
    const seats = [];
    for (let r = 1; r <= data.rows; r++) {
      for (let n = 1; n <= data.seatsPerRow; n++) {
        seats.push({ eventId: event.id, row: r, number: n });
      }
    }
    await this.prisma.seat.createMany({ data: seats });
    return this.findOne(event.id);
  }

  async update(id: string, data: Partial<{
    title: string;
    description: string;
    category: Category;
    imageUrl: string;
    date: string;
    venue: string;
    price: number;
  }>) {
    await this.findOne(id);
    const { date, ...rest } = data;
    return this.prisma.event.update({
      where: { id },
      data: { ...rest, ...(date ? { date: new Date(date) } : {}) },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.ticket.deleteMany({ where: { eventId: id } });
    await this.prisma.seat.deleteMany({ where: { eventId: id } });
    return this.prisma.event.delete({ where: { id } });
  }

  private async releaseExpiredLocks(eventId: string) {
    const now = new Date();
    const expired = await this.prisma.seat.findMany({
      where: { eventId, status: SeatStatus.LOCKED, lockedUntil: { lt: now } },
    });
    for (const seat of expired) {
      await this.prisma.cartItem.deleteMany({ where: { seatId: seat.id } });
      await this.prisma.seat.update({
        where: { id: seat.id },
        data: { status: SeatStatus.AVAILABLE, lockedUntil: null, lockedBy: null },
      });
    }
  }
}
