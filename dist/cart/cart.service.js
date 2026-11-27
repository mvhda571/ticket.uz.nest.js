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
import { SeatStatus } from '../prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
const LOCK_MINUTES = 10;
let CartService = class CartService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getCart(userId) {
        await this.releaseExpired(userId);
        return this.prisma.cartItem.findMany({
            where: { userId },
            include: {
                seat: { include: { event: true } },
            },
        });
    }
    async addSeat(userId, seatId) {
        await this.releaseExpired(userId);
        const seat = await this.prisma.seat.findUnique({
            where: { id: seatId },
            include: { event: true },
        });
        if (!seat)
            throw new NotFoundException('O\'rindiq topilmadi');
        if (seat.status === SeatStatus.SOLD)
            throw new BadRequestException('O\'rindiq sotilgan');
        if (seat.status === SeatStatus.LOCKED && seat.lockedBy !== userId) {
            throw new BadRequestException('O\'rindiq boshqa foydalanuvchi tomonidan band qilingan');
        }
        const existing = await this.prisma.cartItem.findUnique({ where: { seatId } });
        if (existing && existing.userId === userId)
            return this.getCart(userId);
        const lockedUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
        await this.prisma.seat.update({
            where: { id: seatId },
            data: { status: SeatStatus.LOCKED, lockedUntil, lockedBy: userId },
        });
        await this.prisma.cartItem.create({
            data: { userId, seatId, lockedUntil },
        });
        return this.getCart(userId);
    }
    async removeSeat(userId, seatId) {
        const item = await this.prisma.cartItem.findFirst({ where: { userId, seatId } });
        if (!item)
            throw new NotFoundException('Savatda topilmadi');
        await this.prisma.cartItem.delete({ where: { id: item.id } });
        await this.prisma.seat.update({
            where: { id: seatId },
            data: { status: SeatStatus.AVAILABLE, lockedUntil: null, lockedBy: null },
        });
        return this.getCart(userId);
    }
    async releaseExpired(userId) {
        const now = new Date();
        const expired = await this.prisma.cartItem.findMany({
            where: { lockedUntil: { lt: now }, ...(userId ? {} : {}) },
        });
        for (const item of expired) {
            await this.prisma.cartItem.delete({ where: { id: item.id } }).catch(() => null);
            await this.prisma.seat.update({
                where: { id: item.seatId },
                data: { status: SeatStatus.AVAILABLE, lockedUntil: null, lockedBy: null },
            }).catch(() => null);
        }
    }
};
CartService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], CartService);
export { CartService };
//# sourceMappingURL=cart.service.js.map