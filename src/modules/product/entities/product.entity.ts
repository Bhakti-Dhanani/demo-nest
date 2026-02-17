import { ApiProperty } from "@nestjs/swagger";
import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Category } from "../../category/entities/category.entity";

export enum UnitType {
    KG = "kg",
    GRAM = "gram",
    LITER = "liter",
    PIECE = "piece"
}

@Entity()
export class Product {
    @ApiProperty({ example: 1 })
    @PrimaryGeneratedColumn()
    id: number;

    @ApiProperty({ example: 'Tomato' })
    @Column()
    name: string;

    @ApiProperty({ example: 'Fresh red tomatoes' })
    @Column({ type: 'text', nullable: true })
    description: string;

    @ApiProperty({ example: 40.00 })
    @Column("decimal", { precision: 10, scale: 2 })
    price: number;

    @ApiProperty({ enum: UnitType, example: UnitType.KG })
    @Column({ type: "enum", enum: UnitType })
    unit: UnitType;

    @ApiProperty({ example: 100 })
    @Column("decimal", { precision: 10, scale: 2, default: 0 })
    stock: number;

    @ApiProperty({ example: '2026-12-31' })
    @Column({ type: "timestamp", nullable: true })
    expiryDate: Date;

    @ManyToOne(() => Category, (category) => category.products, { onDelete: 'SET NULL' })
    category: Category;

    @ApiProperty()
    @CreateDateColumn()
    createdAt: Date;

    @ApiProperty()
    @UpdateDateColumn()
    updatedAt: Date;
}
