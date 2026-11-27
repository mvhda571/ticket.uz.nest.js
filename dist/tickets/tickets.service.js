var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import QRCode from 'qrcode';
import { SeatStatus } from '../prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
let TicketsService = class TicketsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async pay(userId, cardNumber) {
        if (!cardNumber || cardNumber.replace(/\s/g, '').length < 12) {
            throw new BadRequestException('Karta raqami noto\'g\'ri');
        }
        const items = await this.prisma.cartItem.findMany({
            where: { userId },
            include: { seat: { include: { event: true } } },
        });
        if (!items.length)
            throw new BadRequestException('Savat bo\'sh');
        const now = new Date();
        for (const item of items) {
            if (item.lockedUntil < now) {
                throw new BadRequestException('Band qilish muddati tugagan. Qayta tanlang.');
            }
        }
        const tickets = [];
        for (const item of items) {
            const ticketId = `TKT-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
            const qrPayload = JSON.stringify({
                ticketId,
                eventId: item.seat.eventId,
                seat: `${item.seat.row}-${item.seat.number}`,
                userId,
            });
            const qrCode = await QRCode.toDataURL(qrPayload);
            const ticket = await this.prisma.ticket.create({
                data: {
                    id: ticketId,
                    userId,
                    eventId: item.seat.eventId,
                    seatId: item.seatId,
                    qrCode,
                    status: 'PAID',
                },
                include: { event: true, seat: true },
            });
            await this.prisma.seat.update({
                where: { id: item.seatId },
                data: { status: SeatStatus.SOLD, lockedUntil: null, lockedBy: null },
            });
            await this.prisma.cartItem.delete({ where: { id: item.id } });
            tickets.push(ticket);
        }
        return { message: 'To\'lov muvaffaqiyatli!', tickets };
    }
    async myTickets(userId) {
        return this.prisma.ticket.findMany({
            where: { userId },
            include: { event: true, seat: true },
            orderBy: { paidAt: 'desc' },
        });
    }
    async verify(query) {
        let ticket = await this.prisma.ticket.findUnique({
            where: { id: query },
            include: { event: true, seat: true, user: { select: { name: true, email: true } } },
        });
        const qrTicketId = query.match(/"ticketId"\s*:\s*"([^"]+)"/)?.[1];
        if (!ticket && qrTicketId) {
            ticket = await this.prisma.ticket.findUnique({
                where: { id: qrTicketId },
                include: { event: true, seat: true, user: { select: { name: true, email: true } } },
            });
        }
        if (!ticket) {
            ticket = await this.prisma.ticket.findFirst({
                where: { qrCode: { contains: query } },
                include: { event: true, seat: true, user: { select: { name: true, email: true } } },
            });
        }
        if (!ticket)
            throw new NotFoundException('Chipta topilmadi yoki haqiqiy emas');
        return { valid: true, ticket };
    }
    async stats() {
        const tickets = await this.prisma.ticket.findMany({ include: { event: true } });
        const totalTickets = tickets.length;
        const totalRevenue = tickets.reduce((sum, t) => sum + t.event.price, 0);
        const byCategory = {};
        for (const t of tickets) {
            byCategory[t.event.category] = (byCategory[t.event.category] || 0) + 1;
        }
        return { totalTickets, totalRevenue, byCategory };
    }
};
TicketsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], TicketsService);
export { TicketsService };
//# sourceMappingURL=tickets.service.js.map