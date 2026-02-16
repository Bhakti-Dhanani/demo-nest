import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
    Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    private readonly logger = new Logger(AllExceptionsFilter.name);

    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();

        const status =
            exception instanceof HttpException
                ? exception.getStatus()
                : HttpStatus.INTERNAL_SERVER_ERROR;

        const exceptionResponse =
            exception instanceof HttpException
                ? exception.getResponse()
                : { message: 'Internal server error' };

        const message =
            typeof exceptionResponse === 'object' && exceptionResponse !== null
                ? (exceptionResponse as any).message || (exceptionResponse as any).error || 'Error'
                : exceptionResponse;

        this.logger.error(
            `Http Status: ${status} Error Message: ${JSON.stringify(message)} Path: ${request.url}`,
        );

        response.status(status).json({
            success: false,
            statusCode: status,
            message: Array.isArray(message) ? message[0] : message,
            timestamp: new Date().toISOString(),
            path: request.url,
        });
    }
}
