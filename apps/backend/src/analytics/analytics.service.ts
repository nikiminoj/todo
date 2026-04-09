import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AnalyticsEntity } from './analytics.entity';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(AnalyticsEntity)
    private readonly analyticsRepository: Repository<AnalyticsEntity>,
  ) {}

  async findAll(): Promise<AnalyticsEntity[]> {
    return this.analyticsRepository.find();
  }

  async increment(key: string, amount = 1): Promise<void> {
    const metric = await this.analyticsRepository.findOneBy({ key });
    if (metric) {
      metric.value += amount;
      await this.analyticsRepository.save(metric);
      return;
    }

    const created = this.analyticsRepository.create({ key, value: amount });
    await this.analyticsRepository.save(created);
  }

  async recordEvent(eventName: string): Promise<void> {
    await this.increment(`event_${eventName}`);
  }
}
