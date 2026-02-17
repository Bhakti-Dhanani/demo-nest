import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from "class-validator";
import { DiscountType } from "../entities/coupon.entity";

export class CreateCouponDto {
    @ApiProperty({ example: 'SAVE50', description: 'Unique coupon code' })
    @IsString()
    @IsNotEmpty()
    code: string;

    @ApiProperty({ enum: DiscountType, example: DiscountType.PERCENTAGE })
    @IsEnum(DiscountType)
    @IsNotEmpty()
    discountType: DiscountType;

    @ApiProperty({ example: 50, description: 'Percentage or fixed value' })
    @IsNumber()
    @IsNotEmpty()
    @Min(0)
    discountValue: number;

    @ApiProperty({ example: 499, description: 'Minimum order amount to apply this coupon', required: false })
    @IsNumber()
    @IsOptional()
    @Min(0)
    minOrderAmount?: number;

    @ApiProperty({ example: '2026-12-31', description: 'Expiry date', required: false })
    @IsOptional()
    expiryDate?: Date;
}
