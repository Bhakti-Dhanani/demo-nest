import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Response<T> {
    success: boolean;
    message: string;
    data: T;
    statusCode: number;
}

@Injectable()
export class TransformInterceptor<T>
    implements NestInterceptor<T, Response<T>> {
    intercept(
        context: ExecutionContext,
        next: CallHandler,
    ): Observable<Response<T>> {
        const response = context.switchToHttp().getResponse();
        const statusCode = response.statusCode;

        return next.handle().pipe(
            map((res) => {
                // If the service already returns a structured object with status/message
                const message = res?.message || 'Operation successful';
                const data = res?.data !== undefined ? res.data : res;

                // Clean up data if it contains the message and status we just extracted
                if (typeof data === 'object' && data !== null) {
                    delete data.message;
                    delete data.status;
                }

                return {
                    success: true,
                    message,
                    statusCode,
                    data: data || null,
                };
            }),
        );
    }
}
