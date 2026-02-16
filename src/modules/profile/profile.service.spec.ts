import { Test, TestingModule } from '@nestjs/testing';
import { ProfileService } from './profile.service';
import { UsersService } from '../user/user.service';

describe('ProfileService', () => {
    let service: ProfileService;
    let usersService: UsersService;

    const mockUsersService = {
        getUserById: jest.fn(),
        updateUser: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ProfileService,
                {
                    provide: UsersService,
                    useValue: mockUsersService,
                },
            ],
        }).compile();

        service = module.get<ProfileService>(ProfileService);
        usersService = module.get<UsersService>(UsersService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('getProfile', () => {
        it('should call usersService.getUserById', async () => {
            const userId = 1;
            await service.getProfile(userId);
            expect(usersService.getUserById).toHaveBeenCalledWith(userId);
        });
    });

    describe('updateProfile', () => {
        it('should remove role if user is not admin', async () => {
            const userId = 1;
            const dto = { name: 'New Name', role: 'admin' } as any;
            await service.updateProfile(userId, dto, 'user');
            expect(dto.role).toBeUndefined();
            expect(usersService.updateUser).toHaveBeenCalledWith(userId, dto);
        });

        it('should keep role if user is admin', async () => {
            const userId = 1;
            const dto = { name: 'New Name', role: 'admin' } as any;
            await service.updateProfile(userId, dto, 'admin');
            expect(dto.role).toBe('admin');
            expect(usersService.updateUser).toHaveBeenCalledWith(userId, dto);
        });
    });
});
