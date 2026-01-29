import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { ProductService } from './application/product.service';
import { PRODUCT_REPOSITORY } from './domain/product.repository.token';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    provideRouter(routes),
    {
      provide: PRODUCT_REPOSITORY,
      useExisting: ProductService,
    },
  ],
};
