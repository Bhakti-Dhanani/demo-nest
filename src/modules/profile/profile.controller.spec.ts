import { Test, TestingModule } from '@nestjs/testing';
import { ProfileController } from './profile.controller';
import { ProfileService } from './profile.service';

describe('ProfileController', () => {
    let controller: ProfileController;
    let service: ProfileService;

    const mockProfileService = {
        getProfile: jest.fn(),
        updateProfile: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [ProfileController],
            providers: [
                {
                    provide: ProfileService,
                    useValue: mockProfileService,
                },
            ],
        }).compile();

        controller = module.get<ProfileController>(ProfileController);
        service = module.get<ProfileService>(ProfileService);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('getProfile', () => {
        it('should call profileService.getProfile', async () => {
            const user = { id: 1, role: 'user' };
            await controller.getProfile(user);
            expect(service.getProfile).toHaveBeenCalledWith(user.id);
        });
    });

    describe('updateProfile', () => {
        it('should call profileService.updateProfile', async () => {
            const user = { id: 1, role: 'user' };
            const dto = { name: 'New Name' };
            await controller.updateProfile(user, dto);
            expect(service.updateProfile).toHaveBeenCalledWith(user.id, dto, user.role);
        });
    });
});
