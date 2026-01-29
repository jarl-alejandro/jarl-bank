import {
  AbstractControl,
  AsyncValidatorFn,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { map, of } from 'rxjs';

import { ProductRepository } from '../../domain/product.repository';

export const releaseDateValidator = (): ValidatorFn => {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selected = new Date(control.value);
    if (Number.isNaN(selected.getTime())) {
      return { invalidDate: true };
    }
    return selected >= today ? null : { releaseInPast: true };
  };
};

export const revisionDateValidator = (
  getReleaseValue: () => string | null
): ValidatorFn => {
  return (control: AbstractControl): ValidationErrors | null => {
    const releaseValue = getReleaseValue();
    if (!control.value || !releaseValue) {
      return null;
    }
    const release = new Date(releaseValue);
    const revision = new Date(control.value);
    if (Number.isNaN(release.getTime()) || Number.isNaN(revision.getTime())) {
      return { invalidDate: true };
    }
    const expected = new Date(release);
    expected.setFullYear(expected.getFullYear() + 1);
    return expected.toISOString().split('T')[0] === revision.toISOString().split('T')[0]
      ? null
      : { revisionMismatch: true };
  };
};

export const idExistsValidator = (repository: ProductRepository): AsyncValidatorFn => {
  return (control: AbstractControl) => {
    const value = (control.value ?? '').trim();
    if (!value) {
      return of(null);
    }
    return repository.exists(value).pipe(
      map((exists) => (exists ? { idTaken: true } : null))
    );
  };
};
