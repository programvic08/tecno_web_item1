import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { PrioridadBadgeComponent } from '../../shared/components/prioridad-badge/prioridad-badge.component';
import { FechaCortaPipe } from '../../shared/pipes/fecha-corta.pipe';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { FolioComboboxComponent } from '../../shared/components/folio-combobox/folio-combobox.component';
import { Router } from '@angular/router';
import { ReclamoService } from '../../core/services/reclamo.service';
import { AuthService } from '../../core/services/auth.service';
import { USUARIO_ADMIN_PRUEBA, USUARIO_AGENTE_PRUEBA } from '../../testing/usuarios-prueba';

import { ModificarReclamoComponent } from './modificar-reclamo.component';

describe('ModificarReclamoComponent', () => {
  let component: ModificarReclamoComponent;
  let fixture: ComponentFixture<ModificarReclamoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ModificarReclamoComponent, StatusBadgeComponent, FolioComboboxComponent, FechaCortaPipe, PrioridadBadgeComponent ],
      imports: [ FormsModule, RouterTestingModule ]
    })
    .compileComponents();

    spyOn(TestBed.inject(AuthService), 'obtenerUsuarioActual').and.returnValue(USUARIO_ADMIN_PRUEBA);
    fixture = TestBed.createComponent(ModificarReclamoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('muestra ciudadano y pendiente de asignacion sin controles de estado', () => {
    component.busquedaFolio = 'REC-2026-002';
    component.buscarReclamo();
    fixture.detectChanges();
    const html: HTMLElement = fixture.nativeElement;
    expect(html.textContent).toContain('Ciudadano de Prueba');
    expect(html.textContent).toContain('Pendiente de asignación');
    expect(html.querySelector('form textarea')).toBeNull();
  });

  it('ofrece acciones por estado y muestra resultado al cerrar', () => {
    const service = TestBed.inject(ReclamoService);
    service.asignarAgente('REC-2026-002', USUARIO_AGENTE_PRUEBA);
    component.busquedaFolio = 'REC-2026-002';
    component.buscarReclamo();
    fixture.detectChanges();
    const html: HTMLElement = fixture.nativeElement;
    const acciones = html.querySelector('form .acciones')!;
    expect(acciones.textContent).toContain('Registrar avance');
    expect(acciones.textContent).toContain('Rechazar reclamo');
    expect(html.textContent).not.toContain('Resolver reclamo');
    expect((html.querySelector('button[type=submit]') as HTMLButtonElement).disabled).toBeTrue();
    component.nuevaObservacion = 'Trabajo realizado';
    component.ejecutar('avance');
    fixture.detectChanges();
    expect(acciones.textContent).toContain('Agregar avance');
    expect(acciones.textContent).toContain('Resolver reclamo');
    expect(html.textContent).not.toContain('Rechazar reclamo');

    const botonHistorial = html.querySelector<HTMLButtonElement>('.encabezado-observacion button[aria-haspopup="dialog"]')!;
    const historial = html.querySelector<HTMLDialogElement>('.historial-bitacora')!;
    component.nuevaObservacion = 'Borrador del siguiente avance';
    fixture.detectChanges();
    expect(historial.open).toBeFalse();
    botonHistorial.click();
    expect(historial.open).toBeTrue();
    expect(historial.textContent).toContain('Trabajo realizado');
    historial.querySelector('button')!.click();
    expect(historial.open).toBeFalse();
    expect(component.nuevaObservacion).toBe('Borrador del siguiente avance');

    component.resumenResolucion = 'Se retiró la basura';
    component.ejecutar('resolver');
    fixture.detectChanges();
    expect(html.querySelector('.datos-reclamo')?.textContent).toContain('Resultado del cierre');
    expect(html.textContent).toContain('Resuelto');
    expect(html.querySelector('form textarea')).toBeNull();
  });

  it('abre moderación desde su sección y pide confirmación antes de eliminar', () => {
    const service = TestBed.inject(ReclamoService);
    const eliminar = spyOn(service, 'denunciarYEliminar');
    component.busquedaFolio = 'REC-2026-002';
    component.buscarReclamo();
    component.nuevaObservacion = 'Borrador';
    fixture.detectChanges();

    const html: HTMLElement = fixture.nativeElement;
    const acciones = html.querySelector('.acciones-reclamo')!;
    const moderacion = html.querySelector<HTMLDialogElement>('.modal-moderacion')!;
    expect(acciones.querySelector('a')?.textContent).toContain('Volver a Bandeja');
    // El botón de moderación está en su propia sección, lejos de "Volver a Bandeja"
    expect(acciones.textContent).not.toContain('Denunciar y eliminar');
    expect(moderacion.open).toBeFalse();
    html.querySelector<HTMLButtonElement>('.seccion-moderacion button[aria-haspopup="dialog"]')!.click();
    expect(moderacion.open).toBeTrue();
    expect(moderacion.querySelector<HTMLButtonElement>('.btn-guardar')!.disabled).toBeTrue();

    component.motivoDenuncia = component.motivos[0];
    fixture.detectChanges();
    moderacion.querySelector<HTMLButtonElement>('.btn-guardar')!.click();
    fixture.detectChanges();
    expect(moderacion.textContent).toContain('Sí, eliminar');
    expect(eliminar).not.toHaveBeenCalled();
    expect(component.nuevaObservacion).toBe('Borrador');
    moderacion.close();
  });

  it('pide confirmación y un resumen antes de resolver', () => {
    const service = TestBed.inject(ReclamoService);
    service.asignarAgente('REC-2026-002', USUARIO_AGENTE_PRUEBA);
    service.registrarAvance('REC-2026-002', 'Trabajo realizado');
    const resolver = spyOn(service, 'resolverReclamo').and.callThrough();
    component.busquedaFolio = 'REC-2026-002';
    component.buscarReclamo();
    fixture.detectChanges();

    const html: HTMLElement = fixture.nativeElement;
    const dialogo = html.querySelector<HTMLDialogElement>('.modal-resolucion')!;
    const boton = [...html.querySelectorAll<HTMLButtonElement>('.acciones-reclamo button')]
      .find(b => b.textContent?.includes('Resolver reclamo'))!;
    boton.click();
    fixture.detectChanges();
    expect(dialogo.open).toBeTrue();
    expect(resolver).not.toHaveBeenCalled();
    const confirmar = [...dialogo.querySelectorAll<HTMLButtonElement>('button')]
      .find(b => b.textContent?.includes('Sí, resolver'))!;
    expect(confirmar.disabled).toBeTrue();

    component.resumenResolucion = 'Se reparó la luminaria';
    fixture.detectChanges();
    confirmar.click();
    expect(resolver).toHaveBeenCalledWith('REC-2026-002', 'Se reparó la luminaria');
    expect(dialogo.open).toBeFalse();
  });

  for (const accion of ['resolver', 'rechazar'] as const) {
    it('vuelve a la bandeja tras ' + accion + ' el reclamo', fakeAsync(() => {
      const service = TestBed.inject(ReclamoService);
      const navegar = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
      service.asignarAgente('REC-2026-002', USUARIO_AGENTE_PRUEBA);
      component.busquedaFolio = 'REC-2026-002';
      component.buscarReclamo();
      if (accion === 'resolver') {
        component.nuevaObservacion = 'Trabajo realizado';
        component.ejecutar('avance');
        tick(2000);
        expect(navegar).not.toHaveBeenCalled();
      }
      component.nuevaObservacion = 'Fuera de competencia';
      component.resumenResolucion = 'Trabajo terminado';
      component.ejecutar(accion);
      expect(component.actualizadoExito).toBeTrue();
      tick(1999);
      expect(navegar).not.toHaveBeenCalled();
      tick(1);
      expect(navegar).toHaveBeenCalledWith(['/bandeja-reclamos']);
    }));
  }

});
