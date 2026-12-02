import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { UsersController } from './profile';

@Module({
  imports: [AuthModule],
  controllers: [UsersController],
})
export class UsersModule {}
