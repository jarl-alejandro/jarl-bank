import { Observable } from 'rxjs';

import { Product } from './product';

export interface ProductRepository {
  getAll(): Observable<Product[]>;
  create(product: Product): Observable<Product>;
  update(id: string, product: Product): Observable<Product>;
  delete(id: string): Observable<void>;
  exists(id: string): Observable<boolean>;
}
