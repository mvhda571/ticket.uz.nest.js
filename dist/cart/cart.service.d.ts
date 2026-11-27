import { PrismaService } from '../prisma/prisma.service.js';
export declare class CartService {
    private prisma;
    constructor(prisma: PrismaService);
    getCart(userId: string): Promise<({
        seat: {
            event: {
                id: string;
                createdAt: Date;
                category: string;
                venue: string;
                title: string;
                description: string;
                imageUrl: string;
                date: Date;
                price: number;
                rows: number;
                seatsPerRow: number;
            };
        } & {
            number: number;
            id: string;
            status: string;
            row: number;
            eventId: string;
            lockedUntil: Date | null;
            lockedBy: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        lockedUntil: Date;
        seatId: string;
        userId: string;
    })[]>;
    addSeat(userId: string, seatId: string): Promise<({
        seat: {
            event: {
                id: string;
                createdAt: Date;
                category: string;
                venue: string;
                title: string;
                description: string;
                imageUrl: string;
                date: Date;
                price: number;
                rows: number;
                seatsPerRow: number;
            };
        } & {
            number: number;
            id: string;
            status: string;
            row: number;
            eventId: string;
            lockedUntil: Date | null;
            lockedBy: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        lockedUntil: Date;
        seatId: string;
        userId: string;
    })[]>;
    removeSeat(userId: string, seatId: string): Promise<({
        seat: {
            event: {
                id: string;
                createdAt: Date;
                category: string;
                venue: string;
                title: string;
                description: string;
                imageUrl: string;
                date: Date;
                price: number;
                rows: number;
                seatsPerRow: number;
            };
        } & {
            number: number;
            id: string;
            status: string;
            row: number;
            eventId: string;
            lockedUntil: Date | null;
            lockedBy: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        lockedUntil: Date;
        seatId: string;
        userId: string;
    })[]>;
    private releaseExpired;
}
