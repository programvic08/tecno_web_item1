import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PrioridadReclamo } from '../../../models/reclamo.enums';
import { PrioridadBadgeComponent } from './prioridad-badge.component';

describe('PrioridadBadgeComponent', () => {
  let component: PrioridadBadgeComponent;
  let fixture: ComponentFixture<PrioridadBadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PrioridadBadgeComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(PrioridadBadgeComponent);
    component = fixture.componentInstance;
  });

  it('usa una clase de color por prioridad', () => {
    component.prioridad = PrioridadReclamo.URGENTE;
    fixture.detectChanges();
    const badge: HTMLElement = fixture.nativeElement.querySelector('.badge');
    expect(badge.textContent).toContain('Urgente');
    expect(badge.classList).toContain('prioridad-urgente');
    expect(component.obtenerClase()).toBe('prioridad-urgente');
    component.prioridad = PrioridadReclamo.BAJA;
    expect(component.obtenerClase()).toBe('prioridad-baja');
  });
});
