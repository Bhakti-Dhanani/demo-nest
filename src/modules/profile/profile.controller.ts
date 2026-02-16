import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { ProfileService } from './profile.service';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UpdateUserDto } from '../user/dto/update-user.dto';
import { User as CurrentUser } from '../../common/decoretors/user.decoretor';

@ApiTags('Profile')
@ApiBearerAuth()
@Controller('profile')
@UseGuards(JwtAuthGuard)
export class ProfileController {
    constructor(private readonly profileService: ProfileService) { }

    @Get()
    @ApiOperation({ summary: 'Get logged-in user profile' })
    @ApiResponse({ status: 200, description: 'Current user data' })
    getProfile(@CurrentUser() user: any) {
        return this.profileService.getProfile(user.id);
    }

    @Patch()
    @ApiOperation({ summary: 'Update logged-in user profile' })
    @ApiResponse({ status: 200, description: 'Profile updated successfully' })
    updateProfile(@CurrentUser() user: any, @Body() updateUserDto: UpdateUserDto) {
        return this.profileService.updateProfile(user.id, updateUserDto, user.role);
    }
}
