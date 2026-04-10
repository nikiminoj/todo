import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AnalyticsEntity } from '../src/analytics/analytics.entity';
import { AnalyticsService } from '../src/analytics/analytics.service';

describe('AnalyticsService', () => {
  let service: AnalyticsService;
  let repository: Partial<Repository<AnalyticsEntity>>;

  beforeEach(async () => {
    repository = {
      find: jest.fn().mockResolvedValue([]),
      findOneBy: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockReturnValue({ key: 'test', value: 1 }),
      save: jest.fn().mockResolvedValue({ key: 'test', value: 1 }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        {
          provide: getRepositoryToken(AnalyticsEntity),
          useValue: repository,
        },
      ],
    }).compile();

    service = module.get<AnalyticsService>(AnalyticsService);
  });

  it('should increment a missing metric', async () => {
    await service.increment('event_test');
    expect(repository.findOneBy).toHaveBeenCalledWith({ key: 'event_test' });
    expect(repository.create).toHaveBeenCalledWith({
      key: 'event_test',
      value: 1,
    });
    expect(repository.save).toHaveBeenCalled();
  });

  it('should increment an existing metric', async () => {
    const stored = { key: 'event_test', value: 5 } as AnalyticsEntity;
    (repository.findOneBy as jest.Mock).mockResolvedValueOnce(stored);

    await service.increment('event_test', 2);
    expect(repository.save).toHaveBeenCalledWith({
      key: 'event_test',
      value: 7,
    });
  });
});
