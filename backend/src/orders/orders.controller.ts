import {
  Controller,
  Post,
  Get,
  Patch,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
} from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { PlaceOrderDto } from './dto/place-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { SupabaseUser } from '../auth/supabase-user.type';

@ApiTags('Orders')
@Controller('orders')
@UseGuards(SupabaseAuthGuard)
@ApiBearerAuth('supabase-jwt')
export class OrdersController {
  constructor(private readonly service: OrdersService) {}

  /**
   * POST /api/orders
   * Place a new order from the authenticated user.
   */
  @Post()
  @ApiOperation({ summary: 'Place a new order (auth required)' })
  @HttpCode(HttpStatus.CREATED)
  placeOrder(@Body() dto: PlaceOrderDto, @CurrentUser() user: SupabaseUser) {
    return this.service.placeOrder(user.id, dto);
  }

  /**
   * GET /api/orders
   * List all orders belonging to the authenticated user.
   */
  @Get()
  @ApiOperation({
    summary: "Get the authenticated user's orders (auth required)",
  })
  getMyOrders(@CurrentUser() user: SupabaseUser) {
    return this.service.findMyOrders(user.id);
  }

  /**
   * GET /api/orders/:id/status
   * Get the current tracking status of a single order.
   */
  @Get(':id/status')
  @ApiOperation({ summary: 'Get order tracking status (auth required)' })
  @ApiParam({ name: 'id', description: 'Order UUID' })
  getOrderStatus(@Param('id') id: string, @CurrentUser() user: SupabaseUser) {
    return this.service.getOrderStatus(id, user.id);
  }

  /**
   * PATCH /api/orders/:id/status
   * Admin: advance the status of an order.
   */
  @Patch(':id/status')
  @ApiOperation({ summary: 'Update order status (auth required)' })
  @ApiParam({ name: 'id', description: 'Order UUID' })
  updateStatus(@Param('id') id: string, @Body() dto: UpdateOrderStatusDto) {
    return this.service.updateStatus(id, dto);
  }
}
