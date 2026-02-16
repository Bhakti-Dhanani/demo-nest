import { Injectable, ConflictException, UnauthorizedException, BadRequestException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../user/entities/user.entity';
import { CreateUserDto } from '../user/dto/create-user.dto';
import * as bcrypt from 'bcrypt';
import { MailService } from '../mail/mail.service';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly jwtService: JwtService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly mailService: MailService,
  ) { }

  /**
   * Basic Token Validation
   */
  validateToken(token: string): any {
    try {
      return this.jwtService.verify(token);
    } catch (error) {
      return null;
    }
  }

  /**
   * Generate Access and Refresh Tokens
   */
  async generateTokens(user: User) {
    const payload = { username: user.email, sub: user.id, role: user.role };
    const accessToken = this.jwtService.sign(payload, { expiresIn: '1h' });
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

    return {
      accessToken,
      refreshToken,
    };
  }

  /**
   * Refresh Token Logic
   */
  async refreshToken(token: string) {
    try {
      const payload = this.jwtService.verify(token);
      const user = await this.userRepository.findOne({ where: { id: payload.sub } });
      if (!user) {
        throw new UnauthorizedException('User not found');
      }
      return this.generateTokens(user);
    } catch (e) {
      this.logger.error(`Refresh token failed: ${e.message}`);
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  /**
   * User Registration
   */
  async register(createUserDto: CreateUserDto): Promise<any> {
    const { name, email, password, role } = createUserDto;

    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictException('User with this email already exists.');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = this.generateOtp();
    const otpExpiresAt = this.getOtpExpiry();

    const user = this.userRepository.create({
      name,
      email,
      password: hashedPassword,
      role,
      otp,
      otpExpiresAt,
      is_verified: false,
    });

    await this.userRepository.save(user);
    await this.mailService.sendUserOtp(email, otp);

    return {
      message: 'Registration successful. Please verify your email with the 6-digit OTP sent.',
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          is_active: user.is_active,
        },
      },
    };
  }

  /**
   * User Login
   */
  async login(email: string, password: string): Promise<any> {
    const user = await this.userRepository.createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email })
      .getOne();

    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.is_verified) {
      throw new UnauthorizedException('Account not verified. Please verify your email.');
    }

    const tokens = await this.generateTokens(user);

    return {
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          is_active: user.is_active,
        },
        ...tokens,
      },
    };
  }

  /**
   * OTP Verification
   */
  async verifyOtp(email: string, otp: string): Promise<any> {
    const user = await this.userRepository.createQueryBuilder('user')
      .addSelect('user.otp')
      .addSelect('user.otpExpiresAt')
      .where('user.email = :email', { email })
      .getOne();

    if (!user) {
      throw new BadRequestException('User not found.');
    }

    this.validateOtpInternal(user, otp);

    user.is_verified = true;
    user.otp = null;
    user.otpExpiresAt = null;
    await this.userRepository.save(user);

    return {
      message: 'Email verified successfully. You can now login.',
    };
  }

  /**
   * Resend OTP (Works for both Registration and Password Reset)
   */
  async resendOtp(email: string): Promise<any> {
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      throw new BadRequestException('User not found.');
    }

    const otp = this.generateOtp();
    user.otp = otp;
    user.otpExpiresAt = this.getOtpExpiry();
    await this.userRepository.save(user);

    if (user.is_verified) {

      await this.mailService.sendPasswordResetOtp(email, otp);
    } else {
      await this.mailService.sendUserOtp(email, otp);
    }

    return {
      message: 'A new 6-digit OTP has been sent to your email.',
    };
  }

  /**
   * Forgot Password Request
   */
  async forgotPassword(email: string): Promise<any> {
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      throw new BadRequestException('User with this email does not exist.');
    }

    const otp = this.generateOtp();
    user.otp = otp;
    user.otpExpiresAt = this.getOtpExpiry();
    await this.userRepository.save(user);

    await this.mailService.sendPasswordResetOtp(email, otp);

    return {
      message: 'Password reset OTP sent to your email. Valid for 3 mins.',
    };
  }

  /**
   * Reset Password with OTP
   */
  async resetPassword(resetPasswordDto: ResetPasswordDto): Promise<any> {
    const { email, otp, newPassword } = resetPasswordDto;
    const user = await this.userRepository.createQueryBuilder('user')
      .addSelect('user.otp')
      .addSelect('user.otpExpiresAt')
      .where('user.email = :email', { email })
      .getOne();

    if (!user) {
      throw new BadRequestException('User not found.');
    }

    this.validateOtpInternal(user, otp);

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.otp = null;
    user.otpExpiresAt = null;
    await this.userRepository.save(user);

    return {
      message: 'Password has been reset successfully.',
    };
  }

  // --- Private Helpers ---

  private generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  private getOtpExpiry(): Date {
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 3);
    return expiresAt;
  }

  private validateOtpInternal(user: User, otp: string) {
    if (!user.otp || !user.otpExpiresAt) {
      throw new BadRequestException('No active OTP request found.');
    }

    if (new Date() > user.otpExpiresAt) {
      throw new BadRequestException('OTP has expired.');
    }

    if (user.otp !== otp) {
      throw new BadRequestException('Invalid OTP code.');
    }
  }
}