export declare const Role: {
    readonly USER: "USER";
    readonly ADMIN: "ADMIN";
};
export type Role = (typeof Role)[keyof typeof Role];
export declare const Category: {
    readonly KONSERT: "KONSERT";
    readonly KINO: "KINO";
    readonly SPORT: "SPORT";
    readonly TEATR: "TEATR";
};
export type Category = (typeof Category)[keyof typeof Category];
export declare const SeatStatus: {
    readonly AVAILABLE: "AVAILABLE";
    readonly LOCKED: "LOCKED";
    readonly SOLD: "SOLD";
};
export type SeatStatus = (typeof SeatStatus)[keyof typeof SeatStatus];
export declare const TicketStatus: {
    readonly PAID: "PAID";
    readonly USED: "USED";
    readonly CANCELLED: "CANCELLED";
};
export type TicketStatus = (typeof TicketStatus)[keyof typeof TicketStatus];
