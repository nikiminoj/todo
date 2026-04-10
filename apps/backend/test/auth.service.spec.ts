jest.mock('bcryptjs', () => ({
  compare: jest.fn(async () => true),
  hash: jest.fn(async () => 'hash'),
}));

import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConflictException } from '@nestjs/common';
import { AuthService } from '../src/auth/auth.service';
import { UsersService } from '../src/users/users.service';
import { AnalyticsService } from '../src/analytics/analytics.service';

const mockUsersService = {
  findByUsername: jest.fn(),
  create: jest.fn(),
};

const mockJwtService = {
  sign: jest.fn().mockReturnValue('token'),
};

const mockAnalyticsService = {
  increment: jest.fn().mockResolvedValue(undefined),
};

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: AnalyticsService, useValue: mockAnalyticsService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should sign in a valid user', async () => {
    mockUsersService.findByUsername.mockResolvedValue({
      id: 1,
      username: 'test',
      password: '$2a$10$...',
    });
    const valid = await service.validateUser('test', 'password');
    expect(valid).toEqual({ id: 1, username: 'test' });
  });

  it('should register a new user', async () => {
    mockUsersService.findByUsername.mockResolvedValue(null);
    mockUsersService.create.mockResolvedValue({ id: 1, username: 'newuser' });
    const user = await service.register('newuser', 'password');
    expect(user).toEqual({ id: 1, username: 'newuser' });
    expect(mockAnalyticsService.increment).toHaveBeenCalledWith(
      'auth_registrations',
    );
  });

  it('should throw on duplicate username', async () => {
    mockUsersService.findByUsername.mockResolvedValue({
      id: 1,
      username: 'existing',
    });
    await expect(service.register('existing', 'password')).rejects.toThrow(
      ConflictException,
    );
  });
});
