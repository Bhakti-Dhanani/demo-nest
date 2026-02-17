import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateCategoryDto {
    @ApiProperty({ example: 'Vegetables', description: 'The name of the category' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({ example: 'Fresh green vegetables and organic crops', description: 'The description of the category', required: false })
    @IsString()
    @IsOptional()
    description?: string;
}
