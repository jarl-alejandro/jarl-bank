import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';

import { Product } from '../../domain/product';
import { PRODUCT_REPOSITORY } from '../../domain/product.repository.token';
import { FormProduct } from './form-product';

describe('FormProduct', () => {
  let component: FormProduct;
  let fixture: ComponentFixture<FormProduct>;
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
      imports: [FormProduct],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({}),
            },
          },
        },
        {
          provide: Router,
          useValue: {
            navigateByUrl: () => Promise.resolve(true),
          },
        },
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

    fixture = TestBed.createComponent(FormProduct);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
