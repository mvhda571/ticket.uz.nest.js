import { Category } from '../prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
export declare class EventsService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(category?: string, search?: string): Promise<({
        _count: {
            seats: number;
        };
    } & {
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
    })[]>;
    findOne(id: string): Promise<{
        seats: {
            number: number;
            id: string;
            status: string;
            row: number;
            eventId: string;
            lockedUntil: Date | null;
            lockedBy: string | null;
        }[];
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
    }>;
    create(data: {
        title: string;
        description: string;
        category: Category;
        imageUrl: string;
        date: string;
        venue: string;
        price: number;
        rows: number;
        seatsPerRow: number;
    }): Promise<{
        seats: {
            number: number;
            id: string;
            status: string;
            row: number;
            eventId: string;
            lockedUntil: Date | null;
            lockedBy: string | null;
        }[];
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
    }>;
    update(id: string, data: Partial<{
        title: string;
        description: string;
        category: Category;
        imageUrl: string;
        date: string;
        venue: string;
        price: number;
    }>): Promise<{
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
    }>;
    remove(id: string): Promise<{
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
    }>;
    private releaseExpiredLocks;
}
