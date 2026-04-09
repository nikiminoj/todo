import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { TodosService } from './todos.service';
import { Todo } from './todo.interface';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

class CreateTodoDto {
  title: string;
}

class UpdateTodoDto {
  title?: string;
  completed?: boolean;
}

@Controller('todos')
@UseGuards(JwtAuthGuard)
export class TodosController {
  constructor(private readonly todosService: TodosService) {}

  @Get()
  async findAll(): Promise<Todo[]> {
    return this.todosService.findAll();
  }

  @Post()
  async create(@Body() body: CreateTodoDto): Promise<Todo> {
    return this.todosService.create(body.title);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updates: UpdateTodoDto,
  ): Promise<Todo> {
    return this.todosService.update(id, updates);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.todosService.remove(id);
  }
}
