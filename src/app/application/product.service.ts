import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, map, throwError } from 'rxjs';

import { Product } from '../domain/product';
import { ProductRepository } from '../domain/product.repository';
import {
  ProductApiDTO,
  mapDtoToProduct,
  mapProductToDto,
} from './product.mapper';

interface ProductListResponse {
  data: ProductApiDTO[];
}

interface ProductMutationResponse {
  data: ProductApiDTO;
  message: string;
}

interface ProductDeleteResponse {
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class ProductService implements ProductRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:3002';
  private readonly productsUrl = `${this.baseUrl}/bp/products`;
  private readonly verificationUrl = `${this.baseUrl}/bp/products/verification`;

  getAll(): Observable<Product[]> {
    return this.http.get<ProductListResponse>(this.productsUrl).pipe(
      map((response) => response.data.map((product: ProductApiDTO) => mapDtoToProduct(product))),
      catchError(this.handleError('obtener productos'))
    );
  }

  create(product: Product): Observable<Product> {
    return this.http
      .post<ProductMutationResponse>(this.productsUrl, mapProductToDto(product))
      .pipe(
        map((response) => mapDtoToProduct(response.data)),
        catchError(this.handleError('crear producto'))
      );
  }

  update(id: string, product: Product): Observable<Product> {
    return this.http
      .put<ProductMutationResponse>(`${this.productsUrl}/${id}`, mapProductToDto(product))
      .pipe(
        map((response) => mapDtoToProduct(response.data)),
        catchError(this.handleError('actualizar producto'))
      );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<ProductDeleteResponse>(`${this.productsUrl}/${id}`).pipe(
      map(() => undefined),
      catchError(this.handleError('eliminar producto'))
    );
  }

  exists(id: string): Observable<boolean> {
    return this.http
      .get<boolean>(`${this.verificationUrl}/${id}`)
      .pipe(catchError(this.handleError('verificar producto')));
  }

  private handleError(operation: string) {
    return (error: HttpErrorResponse): Observable<never> => {
      const message =
        error.error?.message ?? error.message ?? `Error al ${operation}`;
      return throwError(() => new Error(message));
    };
  }
}
