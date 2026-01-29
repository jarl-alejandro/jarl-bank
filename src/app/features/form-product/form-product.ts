import { CommonModule } from '@angular/common';
import {
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { map, of, switchMap } from 'rxjs';

import { formatDate } from '../../application/product.mapper';
import { PRODUCT_REPOSITORY } from '../../domain/product.repository.token';
import { Product } from '../../domain/product';
import {
  idExistsValidator,
  releaseDateValidator,
  revisionDateValidator,
} from './product-form.validators';

@Component({
  selector: 'app-form-product',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './form-product.html',
  styleUrl: './form-product.css',
})
export class FormProduct implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productRepository = inject(PRODUCT_REPOSITORY);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly isEditMode = signal(false);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  private readonly initialProduct = signal<Product | null>(null);

  private readonly getReleaseValue = () => this.form?.controls.dateRelease.value ?? null;

  protected readonly form = this.fb.nonNullable.group({
    id: this.fb.control('', {
      validators: [Validators.required, Validators.minLength(3), Validators.maxLength(10)],
      asyncValidators: [idExistsValidator(this.productRepository)],
      updateOn: 'blur',
    }),
    name: this.fb.control('', [
      Validators.required,
      Validators.minLength(5),
      Validators.maxLength(100),
    ]),
    description: this.fb.control('', [
      Validators.required,
      Validators.minLength(10),
      Validators.maxLength(200),
    ]),
    logo: this.fb.control('', [Validators.required]),
    dateRelease: this.fb.control('', [Validators.required, releaseDateValidator()]),
    dateRevision: this.fb.control('', [
      Validators.required,
      revisionDateValidator(this.getReleaseValue),
    ]),
  });

  protected readonly submitLabel = computed(() =>
    this.isEditMode() ? 'Guardar' : 'Agregar'
  );

  ngOnInit(): void {
    this.syncDateRevision();
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.form.controls.id.disable({ emitEvent: false });
      this.form.controls.id.clearAsyncValidators();
      this.form.controls.id.updateValueAndValidity({ emitEvent: false });
      this.loadProduct(id);
    }
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const product: Product = {
      id: (raw.id ?? '').trim(),
      name: (raw.name ?? '').trim(),
      description: (raw.description ?? '').trim(),
      logo: (raw.logo ?? '').trim(),
      dateRelease: new Date(raw.dateRelease ?? ''),
      dateRevision: new Date(raw.dateRevision ?? ''),
    };

    this.loading.set(true);
    this.error.set(null);

    const request$ = this.isEditMode()
      ? this.productRepository.update(product.id, product)
      : this.productRepository.create(product);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigateByUrl('/');
      },
      error: (error: Error) => {
        this.loading.set(false);
        this.error.set(error.message);
      },
    });
  }

  protected onReset(): void {
    const initial = this.initialProduct();
    if (this.isEditMode() && initial) {
      this.form.reset({
        id: initial.id,
        name: initial.name,
        description: initial.description,
        logo: initial.logo,
        dateRelease: formatDate(initial.dateRelease),
        dateRevision: formatDate(initial.dateRevision),
      });
      this.form.controls.id.disable({ emitEvent: false });
      return;
    }
    this.form.reset();
  }

  protected isInvalid(controlName: keyof FormProduct['form']['controls']): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }

  protected hasError(
    controlName: keyof FormProduct['form']['controls'],
    errorCode: string
  ): boolean {
    const control = this.form.controls[controlName];
    return this.isInvalid(controlName) && control.hasError(errorCode);
  }

  private syncDateRevision(): void {
    this.form.controls.dateRelease.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        if (!value) {
          this.form.controls.dateRevision.setValue('', { emitEvent: false });
          return;
        }
        const release = new Date(value);
        if (Number.isNaN(release.getTime())) {
          this.form.controls.dateRevision.setValue('', { emitEvent: false });
          return;
        }
        const revision = new Date(release);
        revision.setFullYear(revision.getFullYear() + 1);
        this.form.controls.dateRevision.setValue(formatDate(revision), {
          emitEvent: false,
        });
        this.form.controls.dateRevision.updateValueAndValidity({ emitEvent: false });
      });
  }

  private loadProduct(id: string): void {
    this.loading.set(true);
    this.productRepository
      .getAll()
      .pipe(
        map((products) => products.find((item) => item.id === id)),
        switchMap((product) => {
          if (!product) {
            return of(null);
          }
          return of(product);
        })
      )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (product) => {
          this.loading.set(false);
          if (!product) {
            this.error.set('Producto no encontrado.');
            return;
          }
          this.initialProduct.set(product);
          this.form.patchValue({
            id: product.id,
            name: product.name,
            description: product.description,
            logo: product.logo,
            dateRelease: formatDate(product.dateRelease),
            dateRevision: formatDate(product.dateRevision),
          });
        },
        error: (error: Error) => {
          this.loading.set(false);
          this.error.set(error.message);
        },
      });
  }

}
