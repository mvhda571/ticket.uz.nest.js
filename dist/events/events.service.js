var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, NotFoundException } from '@nestjs/common';
import { SeatStatus } from '../prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
let EventsService = class EventsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(category, search) {
        const where = {};
        if (category && category !== 'ALL')
            where.category = category;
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
    async findOne(id) {
        const event = await this.prisma.event.findUnique({
            where: { id },
            include: { seats: { orderBy: [{ row: 'asc' }, { number: 'asc' }] } },
        });
        if (!event)
            throw new NotFoundException('Tadbir topilmadi');
        await this.releaseExpiredLocks(id);
        const seats = await this.prisma.seat.findMany({
            where: { eventId: id },
            orderBy: [{ row: 'asc' }, { number: 'asc' }],
        });
        return { ...event, seats };
    }
    async create(data) {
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
    async update(id, data) {
        await this.findOne(id);
        const { date, ...rest } = data;
        return this.prisma.event.update({
            where: { id },
            data: { ...rest, ...(date ? { date: new Date(date) } : {}) },
        });
    }
    async remove(id) {
        await this.findOne(id);
        await this.prisma.ticket.deleteMany({ where: { eventId: id } });
        await this.prisma.seat.deleteMany({ where: { eventId: id } });
        return this.prisma.event.delete({ where: { id } });
    }
    async releaseExpiredLocks(eventId) {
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
};
EventsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], EventsService);
export { EventsService };
//# sourceMappingURL=events.service.js.map