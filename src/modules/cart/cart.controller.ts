import { Controller, Get, Post, Body, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { CartService } from './cart.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { User as CurrentUser } from '../../common/decoretors/user.decoretor';
import { User } from '../user/entities/user.entity';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AddToCartDto } from './dto/add-to-cart.dto';

@ApiTags('Cart')
@ApiBearerAuth()
@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
    constructor(private readonly cartService: CartService) { }

    @Post('add')
    @ApiOperation({ summary: 'Add a product to the cart' })
    @ApiResponse({ status: 201, description: 'Product added to cart successfully.' })
    @ApiResponse({ status: 400, description: 'Insufficient stock or invalid input.' })
    addToCart(
        @CurrentUser() user: User,
        @Body() addToCartDto: AddToCartDto,
    ) {
        return this.cartService.addToCart(addToCartDto.productId, addToCartDto.quantity, user);
    }

    @Get()
    @ApiOperation({ summary: 'Get current user cart' })
    @ApiResponse({ status: 200, description: 'Return all cart items for the user.' })
    getCart(@CurrentUser() user: User) {
        return this.cartService.getCart(user);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Remove an item from the cart' })
    @ApiResponse({ status: 200, description: 'Item removed from cart successfully.' })
    removeFromCart(@Param('id') id: string, @CurrentUser() user: User) {
        return this.cartService.removeFromCart(+id, user);
    }

    @Delete()
    @ApiOperation({ summary: 'Clear the entire cart' })
    @ApiResponse({ status: 200, description: 'Cart cleared successfully.' })
    clearCart(@CurrentUser() user: User) {
        return this.cartService.clearCart(user);
    }

    @Get('summary')
    @ApiOperation({ summary: 'Get cart summary with delivery charges and coupons' })
    @ApiResponse({ status: 200, description: 'Return total bill summary.' })
    @ApiQuery({ name: 'couponCode', required: false, description: 'Coupon code for discount' })
    getSummary(
        @CurrentUser() user: User,
        @Query('couponCode') couponCode?: string,
    ) {
        return this.cartService.getCheckoutSummary(user, couponCode);
    }
}
