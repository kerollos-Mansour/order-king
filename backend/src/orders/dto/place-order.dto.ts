import {
  IsUUID,
  IsString,
  IsOptional,
  IsEnum,
  IsArray,
  ValidateNested,
  ArrayMinSize,
  IsInt,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaymentMethod } from '@prisma/client';

export class OrderItemDto {
  @ApiProperty({ description: 'MenuItem UUID' })
  @IsUUID()
  menuItemId: string;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  quantity: number;
}

export class PlaceOrderDto {
  @ApiProperty({ description: 'Restaurant UUID to order from' })
  @IsUUID()
  restaurantId: string;

  @ApiProperty({
    type: [OrderItemDto],
    description: 'Array of items to order',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @ApiProperty({ example: '123 Main Street, Vienna, Austria' })
  @IsString()
  deliveryAddress: string;

  @ApiProperty({ example: '+4312345678' })
  @IsString()
  contactNumber: string;

  @ApiPropertyOptional({ example: 'No onions please' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({
    enum: PaymentMethod,
    default: PaymentMethod.CASH_ON_DELIVERY,
  })
  @IsOptional()
  @IsEnum(PaymentMethod)
  paymentMethod?: PaymentMethod;
}
