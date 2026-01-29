import { TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';

import { ProductService } from './product.service';
import { Product } from '../domain/product';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;
  const baseUrl = 'http://localhost:3002';
  const productsUrl = `${baseUrl}/bp/products`;
  const verificationUrl = `${baseUrl}/bp/products/verification`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getAll should map response data to products', () => {
    const response = {
      data: [
        {
          id: 'uno',
          name: 'Nombre producto',
          description: 'Descripción producto',
          logo: 'assets-1.png',
          date_release: '2025-01-01',
          date_revision: '2025-01-02',
        },
      ],
    };

    let result: Product[] | undefined;
    service.getAll().subscribe((products) => {
      result = products;
    });

    const req = httpMock.expectOne(productsUrl);
    expect(req.request.method).toBe('GET');
    req.flush(response);

    expect(result?.length).toBe(1);
    expect(result?.[0]).toEqual({
      id: 'uno',
      name: 'Nombre producto',
      description: 'Descripción producto',
      logo: 'assets-1.png',
      dateRelease: new Date('2025-01-01'),
      dateRevision: new Date('2025-01-02'),
    });
  });

  it('create should post product and map response', () => {
    const product: Product = {
      id: 'dos',
      name: 'Nombre producto',
      description: 'Descripción producto',
      logo: 'assets-1.png',
      dateRelease: new Date('2025-01-01'),
      dateRevision: new Date('2025-01-02'),
    };

    let result: Product | undefined;
    service.create(product).subscribe((created) => {
      result = created;
    });

    const req = httpMock.expectOne(productsUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      id: 'dos',
      name: 'Nombre producto',
      description: 'Descripción producto',
      logo: 'assets-1.png',
      date_release: '2025-01-01',
      date_revision: '2025-01-02',
    });

    req.flush({
      message: 'Product added successfully',
      data: {
        id: 'dos',
        name: 'Nombre producto',
        description: 'Descripción producto',
        logo: 'assets-1.png',
        date_release: '2025-01-01',
        date_revision: '2025-01-02',
      },
    });

    expect(result).toEqual(product);
  });

  it('update should put product and map response', () => {
    const product: Product = {
      id: 'uno',
      name: 'Nombre actualizado',
      description: 'Descripción producto',
      logo: 'assets-1.png',
      dateRelease: new Date('2025-01-01'),
      dateRevision: new Date('2025-01-02'),
    };

    let result: Product | undefined;
    service.update('uno', product).subscribe((updated) => {
      result = updated;
    });

    const req = httpMock.expectOne(`${productsUrl}/uno`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({
      id: 'uno',
      name: 'Nombre actualizado',
      description: 'Descripción producto',
      logo: 'assets-1.png',
      date_release: '2025-01-01',
      date_revision: '2025-01-02',
    });

    req.flush({
      message: 'Product updated successfully',
      data: {
        id: 'uno',
        name: 'Nombre actualizado',
        description: 'Descripción producto',
        logo: 'assets-1.png',
        date_release: '2025-01-01',
        date_revision: '2025-01-02',
      },
    });

    expect(result).toEqual(product);
  });

  it('delete should call endpoint and return void', () => {
    let result: void | undefined;
    service.delete('dos').subscribe((value) => {
      result = value;
    });

    const req = httpMock.expectOne(`${productsUrl}/dos`);
    expect(req.request.method).toBe('DELETE');
    req.flush({ message: 'Product removed successfully' });

    expect(result).toBeUndefined();
  });

  it('exists should return boolean response', () => {
    let result: boolean | undefined;
    service.exists('uno').subscribe((exists) => {
      result = exists;
    });

    const req = httpMock.expectOne(`${verificationUrl}/uno`);
    expect(req.request.method).toBe('GET');
    req.flush(true);

    expect(result).toBe(true);
  });

  it('should map api errors with message', () => {
    let errorMessage: string | undefined;
    service.getAll().subscribe({
      error: (error: Error) => {
        errorMessage = error.message;
      },
    });

    const req = httpMock.expectOne(productsUrl);
    req.flush(
      { message: 'Invalid body, check errors' },
      { status: 400, statusText: 'Bad Request' }
    );

    expect(errorMessage).toBe('Invalid body, check errors');
  });
});
