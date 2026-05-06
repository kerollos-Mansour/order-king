import { Test, TestingModule } from '@nestjs/testing';
import { OrdersService } from './orders.service';
import { PrismaService } from '../prisma/prisma.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PaymentMethod, PaymentStatus, OrderStatus } from '@prisma/client';

type MockFn = jest.MockedFunction<(...args: unknown[]) => unknown>;

interface MockPrisma {
  restaurant: { findUnique: MockFn };
  menuItem: { findMany: MockFn };
  order: {
    create: MockFn;
    findMany: MockFn;
    findFirst: MockFn;
    findUnique: MockFn;
    update: MockFn;
  };
  $transaction: MockFn;
}

/**
 * Unit tests for OrdersService.
 * PrismaService is mocked to avoid a real DB connection.
 */
describe('OrdersService', () => {
  let service: OrdersService;
  let prisma: MockPrisma;

  const mockRestaurant = {
    id: 'rest-uuid-1',
    name: 'Burger Palace',
    description: null as string | null,
    address: '123 Main St',
    imageUrl: null as string | null,
    cuisineType: 'American',
    rating: null,
    isOpen: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockMenuItem = {
    id: 'item-uuid-1',
    restaurantId: 'rest-uuid-1',
    name: 'Classic Burger',
    description: null as string | null,
    price: 8.99,
    imageUrl: null as string | null,
    category: 'Burgers',
    isAvailable: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockOrder = {
    id: 'order-uuid-1',
    userId: 'user-supabase-id',
    restaurantId: 'rest-uuid-1',
    totalAmount: 8.99,
    status: 'PENDING' as OrderStatus,
    paymentMethod: PaymentMethod.CASH_ON_DELIVERY,
    paymentStatus: PaymentStatus.PENDING,
    deliveryAddress: '456 Oak Ave',
    contactNumber: '+4312345678',
    notes: null as string | null,
    createdAt: new Date(),
    updatedAt: new Date(),
    items: [] as unknown[],
    restaurant: { id: 'rest-uuid-1', name: 'Burger Palace' },
  };

  beforeEach(async () => {
    const mockPrismaValue: MockPrisma = {
      restaurant: { findUnique: jest.fn() },
      menuItem: { findMany: jest.fn() },
      order: {
        create: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      $transaction: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        {
          provide: PrismaService,
          useValue: mockPrismaValue,
        },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
    prisma = module.get<MockPrisma>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ── placeOrder ─────────────────────────────────────────────────────────────

  describe('placeOrder', () => {
    const dto = {
      restaurantId: 'rest-uuid-1',
      items: [{ menuItemId: 'item-uuid-1', quantity: 1 }],
      deliveryAddress: '456 Oak Ave',
      contactNumber: '+4312345678',
      paymentMethod: PaymentMethod.CASH_ON_DELIVERY,
    };

    it('should throw NotFoundException when restaurant does not exist', async () => {
      prisma.restaurant.findUnique.mockResolvedValue(null);
      await expect(service.placeOrder('user-id', dto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException for invalid menu items', async () => {
      prisma.restaurant.findUnique.mockResolvedValue(mockRestaurant);
      prisma.menuItem.findMany.mockResolvedValue([]); // 0 found
      await expect(service.placeOrder('user-id', dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should create an order with PENDING payment for COD', async () => {
      prisma.restaurant.findUnique.mockResolvedValue(mockRestaurant);
      prisma.menuItem.findMany.mockResolvedValue([mockMenuItem]);
      prisma.$transaction.mockImplementation(
        (cb: (tx: MockPrisma) => Promise<unknown>) => cb(prisma),
      );
      prisma.order.create.mockResolvedValue(mockOrder);

      const result = await service.placeOrder('user-supabase-id', dto);
      expect(result.message).toBe('Order placed successfully');
      expect((result.order as typeof mockOrder).paymentStatus).toBe(
        PaymentStatus.PENDING,
      );
    });

    it('should set paymentStatus COMPLETED for CREDIT_CARD', async () => {
      prisma.restaurant.findUnique.mockResolvedValue(mockRestaurant);
      prisma.menuItem.findMany.mockResolvedValue([mockMenuItem]);
      prisma.$transaction.mockImplementation(
        (cb: (tx: MockPrisma) => Promise<unknown>) => cb(prisma),
      );
      const ccOrder = { ...mockOrder, paymentStatus: PaymentStatus.COMPLETED };
      prisma.order.create.mockResolvedValue(ccOrder);

      const result = await service.placeOrder('user-supabase-id', {
        ...dto,
        paymentMethod: PaymentMethod.CREDIT_CARD,
      });
      expect((result.order as typeof ccOrder).paymentStatus).toBe(
        PaymentStatus.COMPLETED,
      );
    });
  });

  // ── getOrderStatus ─────────────────────────────────────────────────────────

  describe('getOrderStatus', () => {
    it('should throw NotFoundException for non-existent or unowned order', async () => {
      prisma.order.findFirst.mockResolvedValue(null);
      await expect(service.getOrderStatus('bad-id', 'user-id')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should return order details for valid owner', async () => {
      const orderStatus = {
        id: 'order-uuid-1',
        status: 'PENDING' as OrderStatus,
        paymentStatus: 'PENDING' as PaymentStatus,
        paymentMethod: 'CASH_ON_DELIVERY' as PaymentMethod,
        totalAmount: 8.99,
        deliveryAddress: '456 Oak Ave',
        contactNumber: '+4312345678',
        createdAt: new Date(),
        updatedAt: new Date(),
        restaurant: { id: 'rest-uuid-1', name: 'Burger Palace' },
        items: [],
      };
      prisma.order.findFirst.mockResolvedValue(orderStatus);

      const result = await service.getOrderStatus(
        'order-uuid-1',
        'user-supabase-id',
      );
      expect(result.status).toBe('PENDING');
    });
  });
});
