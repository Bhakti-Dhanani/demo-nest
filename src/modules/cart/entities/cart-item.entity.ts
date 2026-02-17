import { ApiProperty } from "@nestjs/swagger";
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from "typeorm";
import { Product } from "../../product/entities/product.entity";
import { User } from "../../user/entities/user.entity";

@Entity()
export class CartItem {
    @ApiProperty({ example: 1 })
    @PrimaryGeneratedColumn()
    id: number;

    @ApiProperty({ type: () => Product })
    @ManyToOne(() => Product)
    product: Product;

    @ApiProperty({ example: 0.5 })
    @Column("decimal", { precision: 10, scale: 2 })
    quantity: number;

    @ApiProperty({ example: 20.00 })
    @Column("decimal", { precision: 10, scale: 2 })
    totalPrice: number;

    @ManyToOne(() => User)
    user: User;

    @ApiProperty()
    @CreateDateColumn()
    createdAt: Date;

    @ApiProperty()
    @UpdateDateColumn()
    updatedAt: Date;
}
