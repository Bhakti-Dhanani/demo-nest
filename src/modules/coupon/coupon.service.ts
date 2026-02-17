import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan, MoreThan } from 'typeorm';
import { Coupon, DiscountType } from './entities/coupon.entity';

@Injectable()
export class CouponService {
    constructor(
        @InjectRepository(Coupon)
        private readonly couponRepository: Repository<Coupon>,
    ) { }

    async findByCode(code: string): Promise<Coupon> {
        const coupon = await this.couponRepository.findOne({
            where: { code, isActive: true },
        });

        if (!coupon) {
            throw new NotFoundException(`Coupon with code "${code}" not found or is inactive`);
        }

        if (coupon.expiryDate && coupon.expiryDate < new Date()) {
            throw new BadRequestException('Coupon has expired');
        }

        return coupon;
    }

    async validateCoupon(code: string, totalAmount: number): Promise<Coupon> {
        const coupon = await this.findByCode(code);

        if (totalAmount < Number(coupon.minOrderAmount)) {
            throw new BadRequestException(`Minimum order amount of ₹${coupon.minOrderAmount} required for this coupon`);
        }

        return coupon;
    }

    calculateDiscount(coupon: Coupon, totalAmount: number): number {
        if (coupon.discountType === DiscountType.PERCENTAGE) {
            return (Number(coupon.discountValue) / 100) * totalAmount;
        } else {
            return Math.min(Number(coupon.discountValue), totalAmount);
        }
    }

    // Basic CRUD for testing
    async create(data: Partial<Coupon>) {
        const coupon = this.couponRepository.create(data);
        return await this.couponRepository.save(coupon);
    }

    async findAll() {
        return await this.couponRepository.find();
    }
}
