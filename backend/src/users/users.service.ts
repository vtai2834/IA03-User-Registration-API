import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { SafeUser } from './interfaces/safe-user.interface';
import { UserEntity } from './entities/user.entity';

const SALT_ROUNDS = 10;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Bcrypt = {
  hash(data: string, saltOrRounds: string | number): Promise<string>;
  compare(data: string, encrypted: string): Promise<boolean>;
};

const typedBcrypt = bcrypt as unknown as Bcrypt;

const hashPassword = (password: string): Promise<string> =>
  typedBcrypt.hash(password, SALT_ROUNDS);

const comparePassword = (plain: string, hashed: string): Promise<boolean> =>
  typedBcrypt.compare(plain, hashed);

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async register(createUserDto: CreateUserDto): Promise<SafeUser> {
    const { email, password } = this.extractCredentials(createUserDto);

    const existingUser = await this.userRepository.findOne({
      where: { email },
      select: ['id'],
    });

    if (existingUser) {
      throw new BadRequestException('Email already registered');
    }

    const hashedPassword = await hashPassword(password);
    const createdUser = this.userRepository.create({
      email,
      password: hashedPassword,
    });
    await this.userRepository.save(createdUser);

    return this.toSafeResponse(createdUser);
  }

  async login(loginUserDto: LoginUserDto): Promise<SafeUser> {
    const { email, password } = this.extractCredentials(loginUserDto);
    const user = await this.userRepository.findOne({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (typeof user.password !== 'string' || user.password.length === 0) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.toSafeResponse(user);
  }

  private toSafeResponse(user: UserEntity): SafeUser {
    return {
      id: user.id,
      email: user.email,
      createdAt: user.createdAt?.toISOString() ?? new Date().toISOString(),
    };
  }

  private extractCredentials(payload: CreateUserDto | LoginUserDto) {
    if (!payload || typeof payload !== 'object') {
      throw new BadRequestException(
        'Request body must include email and password',
      );
    }

    const email = payload.email;
    const password = payload.password;

    if (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim())) {
      throw new BadRequestException('Email is invalid');
    }

    if (typeof password !== 'string' || password.trim().length < 6) {
      throw new BadRequestException(
        'Password must be at least 6 characters long',
      );
    }

    const normalizedPassword = password.trim();

    return {
      email: email.trim().toLowerCase(),
      password: normalizedPassword,
    };
  }
}
