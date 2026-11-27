import { Body, Controller, Get, Post, Query, Req, UseGuards } from '@nestjs/common';
import { TicketsService } from './tickets.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

@Controller('tickets')
export class TicketsController {
  constructor(private tickets: TicketsService) {}

  @Post('pay')
  @UseGuards(JwtAuthGuard)
  pay(@Req() req: { user: { id: string } }, @Body() body: { cardNumber: string }) {
    return this.tickets.pay(req.user.id, body.cardNumber);
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  myTickets(@Req() req: { user: { id: string } }) {
    return this.tickets.myTickets(req.user.id);
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  stats() {
    return this.tickets.stats();
  }

  @Get('verify')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  verify(@Query('q') q: string) {
    return this.tickets.verify(q);
  }
}
