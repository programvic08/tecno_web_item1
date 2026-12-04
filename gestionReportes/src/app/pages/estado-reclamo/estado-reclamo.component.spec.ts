import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PrioridadBadgeComponent } from '../../shared/components/prioridad-badge/prioridad-badge.component';
import { FechaCortaPipe } from '../../shared/pipes/fecha-corta.pipe';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { FolioComboboxComponent } from '../../shared/components/folio-combobox/folio-combobox.component';

import { EstadoReclamoComponent } from './estado-reclamo.component';

describe('EstadoReclamoComponent', () => {
  let component: EstadoReclamoComponent;
  let fixture: ComponentFixture<EstadoReclamoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EstadoReclamoComponent, StatusBadgeComponent, FolioComboboxComponent, FechaCortaPipe, PrioridadBadgeComponent ],
      imports: [ FormsModule, RouterTestingModule ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EstadoReclamoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
