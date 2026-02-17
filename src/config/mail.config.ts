import 'dotenv/config';
import { MailerOptions } from '@nestjs-modules/mailer';

export const mailConfig: MailerOptions = {
    transport: {
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SSL === 'True', // Match the 'True' string in .env
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASSWORD,
        },
    },
    defaults: {
        from: `"No Reply" <${process.env.SMTP_USER}>`,
    },
};
