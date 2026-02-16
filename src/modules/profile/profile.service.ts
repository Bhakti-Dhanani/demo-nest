import { Injectable } from '@nestjs/common';
import { UsersService } from '../user/user.service';
import { UpdateUserDto } from '../user/dto/update-user.dto';
import { User } from '../user/entities/user.entity';

@Injectable()
export class ProfileService {
    constructor(private readonly usersService: UsersService) { }

    async getProfile(userId: number): Promise<any> {
        const user = await this.usersService.getUserById(userId);
        return {
            message: 'User fetched successfully',
            data: user,
        };
    }

    async updateProfile(userId: number, updateUserDto: UpdateUserDto, userRole: string): Promise<any> {
        // Security: Prevent regular users from promoting themselves to admin via profile update
        if (userRole !== 'admin') {
            delete updateUserDto.role;
        }
        const user = await this.usersService.updateUser(userId, updateUserDto);
        return {
            message: 'Profile updated successfully',
            data: user,
        };
    }
}
