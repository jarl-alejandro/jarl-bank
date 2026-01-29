import { Product } from '../domain/product';

export interface ProductApiDTO {
  id: string;
  name: string;
  description: string;
  logo: string;
  date_release: string;
  date_revision: string;
}

export const mapDtoToProduct = (dto: ProductApiDTO): Product => {
  return {
    id: dto.id,
    name: dto.name,
    description: dto.description,
    logo: dto.logo,
    dateRelease: new Date(dto.date_release),
    dateRevision: new Date(dto.date_revision),
  };
};

export const mapProductToDto = (product: Product): ProductApiDTO => {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    logo: product.logo,
    date_release: formatDate(product.dateRelease),
    date_revision: formatDate(product.dateRevision),
  };
};

export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};
