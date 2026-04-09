import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly usersRepository: Repository<UserEntity>,
  ) {}

  async findByUsername(username: string): Promise<UserEntity | null> {
    return this.usersRepository.findOneBy({ username });
  }

  async findById(id: number): Promise<UserEntity | null> {
    return this.usersRepository.findOneBy({ id });
  }

  async create(username: string, password: string): Promise<UserEntity> {
    const user = this.usersRepository.create({ username, password });
    return this.usersRepository.save(user);
  }
}
