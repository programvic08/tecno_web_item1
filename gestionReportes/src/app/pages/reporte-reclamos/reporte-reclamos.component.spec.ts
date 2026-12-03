import { FechaNoFuturaDirective } from '../../shared/directives/fecha-no-futura.directive';
import { FormsModule } from '@angular/forms';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { ReclamoService } from '../../core/services/reclamo.service';
import { AuthService } from '../../core/services/auth.service';
import { USUARIO_ADMIN_PRUEBA } from '../../testing/usuarios-prueba';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import Chart from 'chart.js/auto';

import { ReporteReclamosComponent } from './reporte-reclamos.component';

describe('ReporteReclamosComponent', () => {
  let component: ReporteReclamosComponent;
  let fixture: ComponentFixture<ReporteReclamosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReporteReclamosComponent, FechaNoFuturaDirective, StatusBadgeComponent ],
      imports: [FormsModule]
    })
    .compileComponents();

    // El reporte solo cuenta los reclamos que el usuario puede ver: se prueba con el administrador (ve todos)
    spyOn(TestBed.inject(AuthService), 'obtenerUsuarioActual').and.returnValue(USUARIO_ADMIN_PRUEBA);

    fixture = TestBed.createComponent(ReporteReclamosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('muestra un solo gráfico según la opción seleccionada', () => {
    const html: HTMLElement = fixture.nativeElement;
    const selector = html.querySelector<HTMLSelectElement>('#grafico-reporte')!;
    const selectorTipo = html.querySelector<HTMLSelectElement>('#tipo-grafico-reporte')!;
    const panel = html.querySelector('#grafico-seleccionado')!;
    expect(selector.options.length).toBe(4);
    expect(Chart.getChart(panel.querySelector('canvas')!)?.getDatasetMeta(0).type).toBe('line');

    for (const indice of [1, 2, 3, 0]) {
      const opcion = component.opcionesGrafico[indice];
      selector.selectedIndex = indice;
      selector.dispatchEvent(new Event('change'));
      fixture.detectChanges();
      expect(component.graficoSeleccionado).toBe(opcion);
      expect(panel.querySelectorAll('canvas').length).toBe(1);
      const grafico = Chart.getChart(panel.querySelector('canvas')!);
      expect(grafico?.getDatasetMeta(0).type).toBe(opcion.tipo === 'linea' ? 'line' : 'bar');
      if (opcion.tipo === 'mes') {
        expect(grafico?.data.labels?.length).toBe(12);
      }
      if (opcion.tipo === 'estado') {
        expect(Array.isArray(grafico?.data.datasets[0].backgroundColor)).toBeTrue();
      }

      const tipos = Array.from(selectorTipo.options, tipo => tipo.value);
      expect(tipos).toEqual(opcion.tipo === 'linea' || opcion.tipo === 'mes'
        ? ['line', 'bar'] : ['bar', 'pie']);
      const alternativo = tipos.find(tipo => tipo !== component.tipoVisual)!;
      selectorTipo.value = alternativo;
      selectorTipo.dispatchEvent(new Event('change'));
      fixture.detectChanges();
      expect(panel.querySelectorAll('canvas').length).toBe(1);
      expect(Chart.getChart(panel.querySelector('canvas')!)?.getDatasetMeta(0).type).toBe(alternativo);
    }
  });

  it('envia los filtros actuales al aplicar filtros y actualiza el reporte', () => {
    const service = TestBed.inject(ReclamoService);
    const obtener = spyOn(service, 'obtenerReporte').and.callThrough();
    component.filtroFechaDesde = '2026-09-10';
    component.filtroFechaHasta = '2026-09-12';
    component.filtroCategoria = service.getCategorias()[0].nombre;
    component.filtroEstado = 'En proceso';
    component.aplicarFiltros();
    expect(obtener).toHaveBeenCalledWith({
      fechaDesde: '2026-09-10', fechaHasta: '2026-09-12',
      categoria: component.filtroCategoria, estado: 'En proceso'
    });
    expect(component.reporte.totalReclamos).toBe(1);
    expect(component.isLoading).toBeFalse();
  });

  it('el gráfico mensual muestra solo los meses del rango de fechas', () => {
    component.filtroFechaDesde = '2026-11-19';
    component.filtroFechaHasta = '2026-12-03';
    component.aplicarFiltros();
    const descripcion = component.descripcionBarras('mes', 'Cantidad por mes');
    expect(descripcion).toContain('Nov:');
    expect(descripcion).toContain('Dic:');
    expect(descripcion).not.toContain('Oct:');
    expect(descripcion).not.toContain('Ene:');
  });

  it('muestra Sin datos cuando no hay resoluciones y muestra cero como dato valido', () => {
    component.reporte.tiempoPromedioResolucionDias = null;
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.metricas-resumen').textContent).toContain('Sin datos');
    component.reporte.tiempoPromedioResolucionDias = 0;
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.metricas-resumen').textContent).toContain('0 d');
    expect(fixture.nativeElement.querySelector('.metricas-resumen').textContent).not.toContain('Sin datos');
  });

  for (const campo of ['fechaDesde', 'fechaHasta']) {
    it('rechaza fecha futura en ' + campo + ' y permite corregirla', fakeAsync(() => {
      tick();
      const obtener = spyOn(TestBed.inject(ReclamoService), 'obtenerReporte').and.callThrough();
      const input: HTMLInputElement = fixture.nativeElement.querySelector('#' + campo);
      expect(input.max).not.toBe('');
      input.value = '2999-01-01';
      input.dispatchEvent(new Event('input'));
      tick();
      fixture.detectChanges();
      expect(input.classList.contains('ng-invalid')).toBeTrue();
      expect(fixture.nativeElement.querySelector('.btn-filtrar').disabled).toBeTrue();
      expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('posterior');
      component.aplicarFiltros();
      expect(obtener).not.toHaveBeenCalled();
      input.value = '';
      input.dispatchEvent(new Event('input'));
      tick();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.btn-filtrar').disabled).toBeFalse();
      component.aplicarFiltros();
      expect(obtener).toHaveBeenCalled();
    }));
  }
});
