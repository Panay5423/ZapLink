import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token') || localStorage.getItem('zaplink_token');

  const isPublicAuthRoute = req.url.includes('/auth/login') ||
                            req.url.includes('/auth/register') ||
                            req.url.includes('/auth/verify') ||
                            req.url.includes('/auth/reset-password');

  if (token && !isPublicAuthRoute && !req.headers.has('Authorization')) {
    const reqWithHeader = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(reqWithHeader);
  }

  return next(req);
};
