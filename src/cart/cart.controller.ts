import { Body, Controller, Delete, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { CartService } from './cart.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private cart: CartService) {}

  @Get()
  getCart(@Req() req: { user: { id: string } }) {
    return this.cart.getCart(req.user.id);
  }

  @Post('add')
  add(@Req() req: { user: { id: string } }, @Body() body: { seatId: string }) {
    return this.cart.addSeat(req.user.id, body.seatId);
  }

  @Delete(':seatId')
  remove(@Req() req: { user: { id: string } }, @Param('seatId') seatId: string) {
    return this.cart.removeSeat(req.user.id, seatId);
  }
}
