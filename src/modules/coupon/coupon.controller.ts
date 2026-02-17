import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { CouponService } from './coupon.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/role.guard';
import { Roles } from '../../common/decoretors/role.decoretor';
import { UserRole } from '../user/entities/user.entity';

@ApiTags('Coupons')
@Controller('coupons')
export class CouponController {
    constructor(private readonly couponService: CouponService) { }

    @Post()
    @ApiBearerAuth()
    @Roles(UserRole.ADMIN)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiOperation({ summary: 'Create a new coupon (Admin Only)' })
    @ApiResponse({ status: 201, description: 'Coupon created successfully.' })
    @ApiResponse({ status: 403, description: 'Forbidden - Admin access required.' })
    create(@Body() createCouponDto: CreateCouponDto) {
        return this.couponService.create(createCouponDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all active coupons' })
    @ApiResponse({ status: 200, description: 'Return all coupons.' })
    findAll() {
        return this.couponService.findAll();
    }

    @Get(':code')
    @ApiOperation({ summary: 'Get coupon details by code' })
    @ApiResponse({ status: 200, description: 'Return coupon details.' })
    @ApiResponse({ status: 404, description: 'Coupon not found.' })
    findOne(@Param('code') code: string) {
        return this.couponService.findByCode(code);
    }
}
