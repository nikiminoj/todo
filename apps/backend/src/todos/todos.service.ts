import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AnalyticsService } from '../analytics/analytics.service';
import { TodoEntity } from './todo.entity';
import { Todo } from './todo.interface';

@Injectable()
export class TodosService {
  constructor(
    @InjectRepository(TodoEntity)
    private readonly todosRepository: Repository<TodoEntity>,
    private readonly analyticsService: AnalyticsService,
  ) {}

  async findAll(): Promise<Todo[]> {
    await this.analyticsService.increment('todos_listed');
    return this.todosRepository.find();
  }

  async create(title: string): Promise<Todo> {
    const todo = this.todosRepository.create({ title, completed: false });
    const saved = await this.todosRepository.save(todo);
    await this.analyticsService.increment('todos_created');
    return saved;
  }

  async update(
    id: number,
    updates: Partial<Omit<Todo, 'id'>>,
  ): Promise<Todo> {
    const todo = await this.findOne(id);
    const updated = { ...todo, ...updates };
    const saved = await this.todosRepository.save(updated as TodoEntity);
    await this.analyticsService.increment('todos_updated');
    return saved;
  }

  async remove(id: number): Promise<void> {
    const { affected } = await this.todosRepository.delete(id);
    if (!affected) {
      throw new NotFoundException(`Todo with id ${id} not found`);
    }
    await this.analyticsService.increment('todos_deleted');
  }

  private async findOne(id: number): Promise<Todo> {
    const todo = await this.todosRepository.findOneBy({ id });
    if (!todo) {
      throw new NotFoundException(`Todo with id ${id} not found`);
    }
    return todo;
  }
}
