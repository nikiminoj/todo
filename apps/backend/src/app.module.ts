import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { TodosModule } from './todos/todos.module';
import { UsersModule } from './users/users.module';
import { TodoEntity } from './todos/todo.entity';
import { UserEntity } from './users/user.entity';
import { AnalyticsEntity } from './analytics/analytics.entity';
import { AnalyticsModule } from './analytics/analytics.module';
import { LoggingMiddleware } from './logging/logging.middleware';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'data/todos.sqlite',
      entities: [TodoEntity, UserEntity, AnalyticsEntity],
      synchronize: true,
    }),
    AnalyticsModule,
    AuthModule,
    UsersModule,
    TodosModule,
  ],
  providers: [LoggingMiddleware],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggingMiddleware).forRoutes('*');
  }
}
