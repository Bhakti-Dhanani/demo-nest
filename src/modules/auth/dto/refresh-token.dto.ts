import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class RefreshTokenDto {
    @ApiProperty({ example: 'your.refresh.token.here', description: 'The refresh token' })
    @IsNotEmpty()
    @IsString()
    refresh_token: string;
}
