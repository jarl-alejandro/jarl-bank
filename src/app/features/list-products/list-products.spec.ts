import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { Product } from '../../domain/product';
import { PRODUCT_REPOSITORY } from '../../domain/product.repository.token';
import { ListProducts } from './list-products';

describe('ListProducts', () => {
  let component: ListProducts;
  let fixture: ComponentFixture<ListProducts>;
  const mockProduct: Product = {
    id: 'P-001',
    name: 'Producto Demo',
    description: 'Descripcion de prueba',
    logo: 'https://example.com/logo.png',
    dateRelease: new Date(),
    dateRevision: new Date(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListProducts],
      providers: [
        provideRouter([]),
        {
          provide: PRODUCT_REPOSITORY,
          useValue: {
            getAll: () => of([]),
            create: () => of(mockProduct),
            update: () => of(mockProduct),
            delete: () => of(void 0),
            exists: () => of(false),
          },
        },
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListProducts);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
