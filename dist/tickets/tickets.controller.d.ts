import { TicketsService } from './tickets.service.js';
export declare class TicketsController {
    private tickets;
    constructor(tickets: TicketsService);
    pay(req: {
        user: {
            id: string;
        };
    }, body: {
        cardNumber: string;
    }): Promise<{
        message: string;
        tickets: ({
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
            seat: {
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
            status: string;
            eventId: string;
            seatId: string;
            userId: string;
            qrCode: string;
            paidAt: Date;
        })[];
    }>;
    myTickets(req: {
        user: {
            id: string;
        };
    }): Promise<({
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
        seat: {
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
        status: string;
        eventId: string;
        seatId: string;
        userId: string;
        qrCode: string;
        paidAt: Date;
    })[]>;
    stats(): Promise<{
        totalTickets: number;
        totalRevenue: number;
        byCategory: Record<string, number>;
    }>;
    verify(q: string): Promise<{
        valid: boolean;
        ticket: {
            user: {
                email: string;
                name: string;
            };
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
            seat: {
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
            status: string;
            eventId: string;
            seatId: string;
            userId: string;
            qrCode: string;
            paidAt: Date;
        };
    }>;
}
