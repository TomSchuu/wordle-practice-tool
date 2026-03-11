import { HttpEvent, HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';

export const gameboardInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
): Observable<HttpEvent<unknown>> => {
  const idToken = localStorage.getItem('accessToken');

  if (idToken) {
    const cloned = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${idToken}`),
    });

    return next(cloned);
  }

  return next(req);
};
