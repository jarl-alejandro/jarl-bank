import { Routes } from '@angular/router';
import { ListProducts } from './features/list-products/list-products';
import { FormProduct } from './features/form-product/form-product';

export const routes: Routes = [
  {
    path: '',
    component: ListProducts,
  },
  {
    path: 'form-product',
    component: FormProduct,
  },
  {
    path: 'form-product/:id',
    component: FormProduct,
  }
];
