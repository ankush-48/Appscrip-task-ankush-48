import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
@Catch()
export class ErrorFilter implements ExceptionFilter {
  catch(exception: unknown,host: ArgumentsHost) {
    const ctx=host.switchToHttp(), res=ctx.getResponse(), req=ctx.getRequest();
    const status=exception instanceof HttpException ? exception.getStatus() :
      exception instanceof URIError ? HttpStatus.BAD_REQUEST : HttpStatus.INTERNAL_SERVER_ERROR;
    const body=exception instanceof HttpException ? exception.getResponse() : null;
    const message=typeof body==='string' ? body : body && typeof body==='object' && 'message' in body ? body.message : status===400 ? 'Invalid request' : status===500 ? 'Unable to load catalog' : 'Request failed';
    res.status(status).json({statusCode:status,error:HttpStatus[status] || 'Error',message,path:req.path});
  }
}
