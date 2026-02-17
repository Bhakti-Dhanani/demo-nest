import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import { UnitType } from "../entities/product.entity";

export class CreateProductDto {
    @ApiProperty({ example: 'Tomato', description: 'The name of the product' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({ example: 'Fresh red tomatoes', description: 'The description of the product', required: false })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiProperty({ example: 40.00, description: 'The price per unit' })
    @IsNumber()
    @IsNotEmpty()
    price: number;

    @ApiProperty({ enum: UnitType, example: UnitType.KG, description: 'The unit of measurement' })
    @IsEnum(UnitType)
    @IsNotEmpty()
    unit: UnitType;

    @ApiProperty({ example: 100, description: 'Available stock quantity', required: false, default: 0 })
    @IsNumber()
    @IsOptional()
    stock?: number;

    @ApiProperty({ example: '2026-12-31', description: 'Expiry date of the product', required: false })
    @IsOptional()
    expiryDate?: Date;

    @ApiProperty({ example: 1, description: 'The ID of the category this product belongs to' })
    @IsInt()
    @IsNotEmpty()
    categoryId: number;
}
