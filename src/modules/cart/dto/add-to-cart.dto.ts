import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, IsNumber, Min } from "class-validator";

export class AddToCartDto {
    @ApiProperty({ example: 1, description: 'The ID of the product' })
    @IsInt()
    @IsNotEmpty()
    productId: number;

    @ApiProperty({ example: 0.5, description: 'The quantity to add (can be decimal for kg/gram products)', minimum: 0.01 })
    @IsNumber()
    @IsNotEmpty()
    @Min(0.01)
    quantity: number;
}
