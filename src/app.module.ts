import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseConfig } from './config/database.config';
import { User } from './modules/user/entities/user.entity';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/user/user.module';
import { MailModule } from './modules/mail/mail.module';
import { ProfileModule } from './modules/profile/profile.module';
import { CategoryModule } from './modules/category/category.module';
import { ProductModule } from './modules/product/product.module';
import { CartModule } from './modules/cart/cart.module';
import { CouponModule } from './modules/coupon/coupon.module';
import { Category } from './modules/category/entities/category.entity';
import { Product } from './modules/product/entities/product.entity';
import { CartItem } from './modules/cart/entities/cart-item.entity';
import { Coupon } from './modules/coupon/entities/coupon.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot(
      {
        ...databaseConfig,
        entities: [
          User,
          Category,
          Product,
          CartItem,
          Coupon,
        ]
      }
    ),
    AuthModule,
    UsersModule,
    MailModule,
    ProfileModule,
    CategoryModule,
    ProductModule,
    CartModule,
    CouponModule,
  ],
  controllers: [AppController],
  providers: [AppService],
  exports: [TypeOrmModule],
})
export class AppModule { }
