export const Role = {
  USER: 'USER',
  ADMIN: 'ADMIN',
} as const;
export type Role = (typeof Role)[keyof typeof Role];

export const Category = {
  KONSERT: 'KONSERT',
  KINO: 'KINO',
  SPORT: 'SPORT',
  TEATR: 'TEATR',
  BOSHQA: 'BOSHQA',
} as const;
export type Category = (typeof Category)[keyof typeof Category];

export const SeatStatus = {
  AVAILABLE: 'AVAILABLE',
  LOCKED: 'LOCKED',
  SOLD: 'SOLD',
} as const;
export type SeatStatus = (typeof SeatStatus)[keyof typeof SeatStatus];

export const TicketStatus = {
  PAID: 'PAID',
  USED: 'USED',
  CANCELLED: 'CANCELLED',
} as const;
export type TicketStatus = (typeof TicketStatus)[keyof ty