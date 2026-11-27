import { Category } from '../prisma/enums.js';
import { EventsService } from './events.service.js';
export declare class EventsController {
    private events;
    constructor(events: EventsService);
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
    create(body: {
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
    update(id: string, body: Record<string, unknown>): Promise<{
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
}
