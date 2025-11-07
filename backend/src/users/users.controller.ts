import { Body, Controller, Post } from '@nestjs/common';
import type { CreateUserDto } from './dto/create-user.dto';
import type { LoginUserDto } from './dto/login-user.dto';
import type { SafeUser } from './interfaces/safe-user.interface';
import { UsersService } from './users.service';

@Controller('user')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('register')
  async register(@Body() createUserDto: CreateUserDto): Promise<{
    message: string;
    user: SafeUser;
  }> {
    const user = await this.usersService.register(createUserDto);
    return {
      message: 'Registration successful',
      user,
    };
  }

  @Post('login')
  async login(@Body() loginUserDto: LoginUserDto): Promise<{
    message: string;
    user: SafeUser;
  }> {
    const user = await this.usersService.login(loginUserDto);
    return {
      message: 'Login successful',
      user,
    };
  }
}
