import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PlaceOrderDto } from './dto/place-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { PaymentMethod, PaymentStatus } from '@prisma/client';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Place a new order.
   *
   * Flow:
   * 1. Validate all requested menu items exist & belong to the restaurant.
   * 2. Calculate total amount from current menu item prices.
   * 3. Simulate payment:
   *    - CASH_ON_DELIVERY → PaymentStatus.PENDING
   *    - CREDIT_CARD      → PaymentStatus.COMPLETED (mock approval)
   * 4. Persist order + order items in a transaction.
   */
  async placeOrder(userId: string, dto: PlaceOrderDto) {
    const {
      restaurantId,
      items,
      deliveryAddress,
      contactNumber,
      notes,
      paymentMethod,
    } = dto;

    // ── 1. Verify restaurant exists ──────────────────────────────────────────
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id: restaurantId },
    });
    if (!restaurant) {
      throw new NotFoundException(`Restaurant "${restaurantId}" not found`);
    }

    // ── 2. Validate menu items & compute total ───────────────────────────────
    const menuItemIds = items.map((i) => i.menuItemId);
    const menuItems = await this.prisma.menuItem.findMany({
      where: {
        id: { in: menuItemIds },
        restaurantId,
        isAvailable: true,
      },
    });

    if (menuItems.length !== menuItemIds.length) {
      throw new BadRequestException(
        'One or more menu items are invalid, unavailable, or do not belong to this restaurant.',
      );
    }

    const priceMap = new Map(menuItems.map((m) => [m.id, m.price]));
    let totalAmount = 0;

    const orderItemsData = items.map((item) => {
      const price = Number(priceMap.get(item.menuItemId));
      totalAmount += price * item.quantity;
      return {
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        priceAtPurchase: price,
      };
    });

    // ── 3. Simulate payment ──────────────────────────────────────────────────
    const resolvedPaymentMethod =
      paymentMethod ?? PaymentMethod.CASH_ON_DELIVERY;
    const paymentStatus =
      resolvedPaymentMethod === PaymentMethod.CREDIT_CARD
        ? PaymentStatus.COMPLETED // mock: credit card always succeeds
        : PaymentStatus.PENDING; // COD: payment on delivery

    // ── 4. Persist in a transaction ──────────────────────────────────────────
    const order = await this.prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          userId,
          restaurantId,
          totalAmount,
          deliveryAddress,
          contactNumber,
          notes,
          paymentMethod: resolvedPaymentMethod,
          paymentStatus,
          status: 'PENDING',
          items: {
            create: orderItemsData,
          },
        },
        include: {
          items: {
            include: { menuItem: true },
          },
          restaurant: { select: { id: true, name: true } },
        },
      });
      return newOrder;
    });

    return {
      message: 'Order placed successfully',
      order,
    };
  }

  /**
   * Return all orders that belong to the authenticated user.
   */
  findMyOrders(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: {
        restaurant: { select: { id: true, name: true, imageUrl: true } },
        items: {
          include: {
            menuItem: {
              select: { id: true, name: true, imageUrl: true, price: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Get the tracking status of a single order.
   * Only the owning user may query their order.
   */
  async getOrderStatus(orderId: string, userId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      select: {
        id: true,
        status: true,
        paymentStatus: true,
        paymentMethod: true,
        totalAmount: true,
        deliveryAddress: true,
        contactNumber: true,
        createdAt: true,
        updatedAt: true,
        restaurant: { select: { id: true, name: true } },
        items: {
          include: {
            menuItem: { select: { id: true, name: true, price: true } },
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException(
        `Order "${orderId}" not found or does not belong to you`,
      );
    }

    return order;
  }

  /**
   * Admin/internal: advance an order's status.
   */
  async updateStatus(orderId: string, dto: UpdateOrderStatusDto) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });
    if (!order) throw new NotFoundException(`Order "${orderId}" not found`);

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: dto.status },
    });
  }
}
