import { MailerService } from '@nestjs-modules/mailer';
import { Injectable, Logger, InternalServerErrorException } from '@nestjs/common';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private readonly mailerService: MailerService) { }

  /**
   * Send Welcome/Verification OTP
   */
  async sendUserOtp(email: string, otp: string) {
    try {
      await this.mailerService.sendMail({
        to: email,
        subject: 'Welcome! Verify your email',
        html: this.getOtpTemplate('Welcome!', 'Thank you for registering. Please use the following OTP to verify your email address:', otp, '#007bff'),
      });
      this.logger.log(`Verification OTP sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send verification email to ${email}: ${error.message}`);
      throw new InternalServerErrorException('Email service temporarily unavailable');
    }
  }

  /**
   * Send Password Reset OTP
   */
  async sendPasswordResetOtp(email: string, otp: string) {
    try {
      await this.mailerService.sendMail({
        to: email,
        subject: 'Password Reset - Action Required',
        html: this.getOtpTemplate('Password Reset Request', 'We received a request to reset your password. Use the following OTP to proceed:', otp, '#dc3545'),
      });
      this.logger.log(`Password reset OTP sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send password reset email to ${email}: ${error.message}`);
      throw new InternalServerErrorException('Email service temporarily unavailable');
    }
  }

  /**
   * Private Template Helper
   */
  private getOtpTemplate(title: string, message: string, otp: string, color: string): string {
    return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 30px; border: 1px solid #f0f0f0; border-radius: 10px; max-width: 600px; margin: auto;">
        <h2 style="color: #333; margin-bottom: 20px;">${title}</h2>
        <p style="color: #666; font-size: 16px; line-height: 1.5;">${message}</p>
        <div style="background-color: #f8f9fa; padding: 25px; text-align: center; border-radius: 8px; margin: 30px 0; border: 1px dashed #ccc;">
          <span style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: ${color};">${otp}</span>
        </div>
        <p style="color: #999; font-size: 14px;">This OTP is valid for 3 minutes. If you did not request this, please ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
        <p style="font-size: 12px; color: #bbb; text-align: center;">This is an automated message, please do not reply.</p>
      </div>
    `;
  }
}
