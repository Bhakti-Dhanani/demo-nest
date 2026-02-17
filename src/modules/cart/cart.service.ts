import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartItem } from './entities/cart-item.entity';
import { ProductService } from '../product/product.service';
import { User } from '../user/entities/user.entity';
import { CouponService } from '../coupon/coupon.service';

@Injectable()
export class CartService {
    constructor(
        @InjectRepository(CartItem)
        private readonly cartRepository: Repository<CartItem>,
        private readonly productService: ProductService,
        private readonly couponService: CouponService,
    ) { }

    async addToCart(productId: number, quantity: number, user: User) {
        const product = await this.productService.findOne(productId);

        if (product.stock < quantity) {
            throw new BadRequestException("Insufficient stock");
        }

        const totalPrice = Number(product.price) * quantity;

        // Check if item already exists in cart for this user
        let cartItem = await this.cartRepository.findOne({
            where: { product: { id: productId }, user: { id: user.id } },
        });

        if (cartItem) {
            cartItem.quantity = Number(cartItem.quantity) + quantity;
            cartItem.totalPrice = Number(cartItem.totalPrice) + totalPrice;
        } else {
            cartItem = this.cartRepository.create({
                product,
                quantity,
                totalPrice,
                user,
            });
        }

        return await this.cartRepository.save(cartItem);
    }

    async getCart(user: User) {
        const cartItems = await this.cartRepository.find({
            where: { user: { id: user.id } },
            relations: ['product'],
        });

        return this.calculateSummary(cartItems);
    }

    private calculateSummary(cartItems: CartItem[], couponCode?: string, appliedCoupon?: any) {
        let subTotal = 0;
        cartItems.forEach(item => {
            subTotal += Number(item.totalPrice);
        });

        const DELIVERY_THRESHOLD = 199;
        const DELIVERY_CHARGE = 40;
        const GST_PERCENTAGE = 0.18; // 18% GST

        let deliveryFee = (subTotal >= DELIVERY_THRESHOLD || subTotal === 0) ? 0 : DELIVERY_CHARGE;

        let discount = 0;
        if (appliedCoupon) {
            discount = this.couponService.calculateDiscount(appliedCoupon, subTotal);
        }

        const gstAmount = (subTotal - discount) * GST_PERCENTAGE;
        const totalBill = subTotal + deliveryFee + gstAmount - discount;

        return {
            items: cartItems,
            subTotal,
            deliveryFee,
            gstAmount: Number(gstAmount.toFixed(2)),
            discount: Number(discount.toFixed(2)),
            couponCode: couponCode || null,
            totalBill: Number(Math.max(0, totalBill).toFixed(2)),
        };
    }

    async removeFromCart(id: number, user: User) {
        const cartItem = await this.cartRepository.findOne({
            where: { id, user: { id: user.id } },
        });

        if (!cartItem) {
            throw new NotFoundException("Cart item not found");
        }

        return await this.cartRepository.remove(cartItem);
    }

    async clearCart(user: User) {
        await this.cartRepository.delete({ user: { id: user.id } });
    }

    async getCheckoutSummary(user: User, couponCode?: string) {
        const cartItems = await this.cartRepository.find({
            where: { user: { id: user.id } },
            relations: ['product'],
        });

        let appliedCoupon: any = null;
        if (couponCode && couponCode.trim() !== '') {
            let subTotalTemp = 0;
            cartItems.forEach(item => subTotalTemp += Number(item.totalPrice));
            appliedCoupon = await this.couponService.validateCoupon(couponCode, subTotalTemp);
        }

        return this.calculateSummary(cartItems, couponCode, appliedCoupon);
    }
}
