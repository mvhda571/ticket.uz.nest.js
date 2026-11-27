import { CartService } from './cart.service.js';
export declare class CartController {
    private cart;
    constructor(cart: CartService);
    getCart(req: {
        user: {
            id: string;
        };
    }): Promise<({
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
    add(req: {
        user: {
            id: string;
        };
    }, body: {
        seatId: string;
    }): Promise<({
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
    remove(req: {
        user: {
            id: string;
        };
    }, seatId: string): Promise<({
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
}
