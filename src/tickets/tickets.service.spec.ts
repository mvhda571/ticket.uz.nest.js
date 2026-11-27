import { Test } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { TicketsService } from './tickets.service.js';

describe('TicketsService', () => {
  it('verifies a ticket from a scanned QR payload', async () => {
    const ticket = { id: 'TKT-123' };
    const findUnique = vi.fn().mockResolvedValueOnce(null).mockResolvedValueOnce(ticket);
    const module = await Test.createTestingModule({
      providers: [
        TicketsService,
        { provide: PrismaService, useValue: { ticket: { findUnique } } },
      ],
    }).compile();
    const service = module.get(TicketsService);
    const qrPayload = JSON.stringify({ ticketId: ticket.id, eventId: 'event-1' });

    await expect(service.verify(qrPayload)).resolves.toEqual({ valid: true, ticket });
    expect(findUnique).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ where: { id: ticket.id } }),
    );
    await module.close();
  });
});
