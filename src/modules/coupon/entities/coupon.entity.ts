import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";
import { ApiProperty } from "@nestjs/swagger";

export enum DiscountType {
    PERCENTAGE = "percentage",
    FIXED = "fixed"
}

@Entity()
export class Coupon {
    @ApiProperty({ example: 1 })
    @PrimaryGeneratedColumn()
    id: number;

    @ApiProperty({ example: 'SAVE50' })
    @Column({ unique: true })
    code: string;

    @ApiProperty({ enum: DiscountType, example: DiscountType.PERCENTAGE })
    @Column({ type: "enum", enum: DiscountType })
    discountType: DiscountType;

    @ApiProperty({ example: 50 })
    @Column("decimal", { precision: 10, scale: 2 })
    discountValue: number;

    @ApiProperty({ example: 499, description: 'Minimum order amount to apply this coupon' })
    @Column("decimal", { precision: 10, scale: 2, default: 0 })
    minOrderAmount: number;

    @ApiProperty({ example: '2026-12-31' })
    @Column({ type: "timestamp", nullable: true })
    expiryDate: Date;

    @ApiProperty({ example: true })
    @Column({ default: true })
    isActive: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
