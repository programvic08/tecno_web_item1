import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Reclamo } from '../../../models/reclamo.model';
import { EstadoReclamo, PrioridadReclamo } from '../../../models/reclamo.enums';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';
import { FolioComboboxComponent } from './folio-combobox.component';

const reclamo = (id: number, folio: string, categoria: string): Reclamo => ({
  id, folio, categoria, subcategoria: 'Sub', descripcion: '', esRecurrente: false,
  direccion: '', ubicacion: 'Calle ' + id, fecha: '2026-11-0' + id,
  prioridad: PrioridadReclamo.MEDIA, estado: EstadoReclamo.RECIBIDO, agenteAsignado: 'Sin asignar'
});

describe('FolioComboboxComponent', () => {
  let component: FolioComboboxComponent;
  let fixture: ComponentFixture<FolioComboboxComponent>;
  let input: HTMLInputElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FolioComboboxComponent, StatusBadgeComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(FolioComboboxComponent);
    component = fixture.componentInstance;
    component.reclamos = [reclamo(1, 'REC-2026-001', 'Aseo y Ornato'), reclamo(2, 'REC-2026-002', 'Alumbrado Público')];
    fixture.detectChanges();
    input = fixture.nativeElement.querySelector('input');
  });

  const opciones = (): HTMLElement[] =>
    [...fixture.nativeElement.querySelectorAll('.combo-folio__opcion')];

  it('muestra todos los reclamos al abrir y filtra al escribir', () => {
    input.dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect(opciones().length).toBe(2);

    input.value = 'alumbrado';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(opciones().length).toBe(1);
    expect(opciones()[0].textContent).toContain('REC-2026-002');
  });

  it('emite el reclamo elegido y actualiza el texto', () => {
    const elegido = jasmine.createSpy('elegido');
    const texto = jasmine.createSpy('texto');
    component.elegido.subscribe(elegido);
    component.textoChange.subscribe(texto);
    input.dispatchEvent(new Event('focus'));
    fixture.detectChanges();

    opciones()[1].click();
    expect(elegido).toHaveBeenCalledWith(component.reclamos[1]);
    expect(texto).toHaveBeenCalledWith('REC-2026-002');
    expect(component.abierta).toBeFalse();
  });

  it('pide buscar lo escrito con Enter cuando ninguna opción coincide', () => {
    const buscar = jasmine.createSpy('buscar');
    component.buscar.subscribe(buscar);
    input.value = 'zzz';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(buscar).toHaveBeenCalled();
  });
});
