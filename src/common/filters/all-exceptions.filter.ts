import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();

        const status =
            exception instanceof HttpException
                ? exception.getStatus()
                : HttpStatus.INTERNAL_SERVER_ERROR;

        const message =
            exception instanceof HttpException
                ? exception.getResponse()
                : 'Internal server error';

        const cleanMessage = typeof message === 'object' && (message as any).message
            ? (message as any).message
            : message;

        response.status(status).json({
            settings: {
                success: 0,
                message: Array.isArray(cleanMessage) ? cleanMessage.join(', ') : cleanMessage,
            },
            data: [],
        });
    }
}
