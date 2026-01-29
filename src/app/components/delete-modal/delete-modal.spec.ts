import { By } from '@angular/platform-browser';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteModal } from './delete-modal';

describe('DeleteModal', () => {
  let component: DeleteModal;
  let fixture: ComponentFixture<DeleteModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteModal],
    })
      .compileComponents();

    fixture = TestBed.createComponent(DeleteModal);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render modal when show is true', () => {
    component.show = true;
    component.productName = 'Producto demo';
    fixture.detectChanges();

    const modal = fixture.debugElement.query(By.css('.modal'));
    expect(modal).toBeTruthy();

    const name = fixture.debugElement.query(By.css('strong'));
    expect(name.nativeElement.textContent).toContain('Producto demo');
  });

  it('should emit close when overlay is clicked', () => {
    component.show = true;
    fixture.detectChanges();

    let closed = false;
    component.close.subscribe(() => {
      closed = true;
    });
    const overlay = fixture.debugElement.query(By.css('.modal__overlay'));
    overlay.triggerEventHandler('click', {});

    expect(closed).toBe(true);
  });

  it('should emit confirm when confirm button is clicked', () => {
    component.show = true;
    fixture.detectChanges();

    let confirmed = false;
    component.confirm.subscribe(() => {
      confirmed = true;
    });
    const confirmButton = fixture.debugElement.query(By.css('.btn.btn--primary'));
    confirmButton.triggerEventHandler('click', {});

    expect(confirmed).toBe(true);
  });
});
