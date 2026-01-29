import { CommonModule } from '@angular/common';
import { Component, DestroyRef, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';

import { DeleteModal } from '../../components/delete-modal/delete-modal';
import { Product } from '../../domain/product';
import { PRODUCT_REPOSITORY } from '../../domain/product.repository.token';

@Component({
  selector: 'app-list-products',
  imports: [CommonModule, RouterLink, DeleteModal],
  templateUrl: './list-products.html',
  styleUrl: './list-products.css',
})
export class ListProducts implements OnInit {
  private readonly productRepository = inject(PRODUCT_REPOSITORY);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchInput = new Subject<string>();

  protected readonly products = signal<Product[]>([]);
  protected readonly searchTerm = signal('');
  protected readonly pageSize = signal(5);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly openMenuId = signal<string | null>(null);
  protected readonly showDeleteModal = signal(false);
  protected readonly productToDelete = signal<Product | null>(null);

  protected readonly filteredProducts = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    if (!term) {
      return this.products();
    }
    return this.products().filter((product) => {
      const haystack = `${product.id} ${product.name} ${product.description}`.toLowerCase();
      return haystack.includes(term);
    });
  });

  protected readonly displayedProducts = computed(() =>
    this.filteredProducts().slice(0, this.pageSize())
  );

  protected readonly resultsCount = computed(() => this.filteredProducts().length);
  protected readonly skeletonRows = computed(() =>
    Array.from({ length: this.pageSize() }, (_, index) => index)
  );

  ngOnInit(): void {
    this.loadProducts();
    this.searchInput
      .pipe(
        debounceTime(250),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((term) => this.searchTerm.set(term));
  }

  @HostListener('document:click')
  closeMenus(): void {
    this.openMenuId.set(null);
  }

  protected onSearch(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchInput.next(target.value ?? '');
  }

  protected onPageSizeChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const value = Number(target.value);
    this.pageSize.set(Number.isNaN(value) ? 5 : value);
  }

  protected toggleMenu(productId: string, event: Event): void {
    event.stopPropagation();
    this.openMenuId.set(this.openMenuId() === productId ? null : productId);
  }

  protected openDeleteModal(product: Product, event?: Event): void {
    event?.stopPropagation();
    this.productToDelete.set(product);
    this.showDeleteModal.set(true);
    this.openMenuId.set(null);
  }

  protected closeDeleteModal(): void {
    this.showDeleteModal.set(false);
    this.productToDelete.set(null);
  }

  protected confirmDelete(): void {
    const product = this.productToDelete();
    if (!product) {
      return;
    }
    this.loading.set(true);
    this.productRepository
      .delete(product.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.closeDeleteModal();
          this.loadProducts();
        },
        error: (error: Error) => {
          this.loading.set(false);
          this.error.set(error.message);
        },
      });
  }

  protected formatDate(date: Date): string {
    return new Intl.DateTimeFormat('es-CO').format(date);
  }

  protected trackById(_: number, product: Product): string {
    return product.id;
  }

  protected trackByIndex(index: number): number {
    return index;
  }

  private loadProducts(): void {
    this.loading.set(true);
    this.error.set(null);
    this.productRepository
      .getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (products) => {
          this.products.set(products);
          this.loading.set(false);
        },
        error: (error: Error) => {
          this.loading.set(false);
          this.error.set(error.message);
        },
      });
  }
}
