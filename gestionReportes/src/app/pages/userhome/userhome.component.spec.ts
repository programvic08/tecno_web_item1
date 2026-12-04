import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { UserhomeComponent } from './userhome.component';
import { ReportesCarouselComponent } from '../../shared/components/reportes-carousel/reportes-carousel.component';
import { FaqComponent } from '../../shared/components/faq/faq.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { FechaCortaPipe } from '../../shared/pipes/fecha-corta.pipe';
import { ReclamoService } from '../../core/services/reclamo.service';
import { AuthService } from '../../core/services/auth.service';
import { RUTAS } from '../../core/config/navegacion.config';
import { USUARIO_ADMIN_PRUEBA } from '../../testing/usuarios-prueba';

describe('UserhomeComponent', () => {
  let component: UserhomeComponent;
  let fixture: ComponentFixture<UserhomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [UserhomeComponent, ReportesCarouselComponent, FaqComponent, StatusBadgeComponent, FechaCortaPipe]
    })
    .compileComponents();

    // El test de abajo modifica un reclamo para simular un cambio en el ranking: requiere un usuario que pueda hacerlo
    spyOn(TestBed.inject(AuthService), 'obtenerUsuarioActual').and.returnValue(USUARIO_ADMIN_PRUEBA);

    fixture = TestBed.createComponent(UserhomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('mantiene cuatro accesos informativos independientes del ranking', () => {
    expect(component.diapositivas.length).toBe(4);
    expect(component.diapositivas.slice(0, 3).map(d => d.ruta)).toEqual([RUTAS.crear, RUTAS.estado, RUTAS.historial]);
    const anteriores = component.diapositivas;
    TestBed.inject(ReclamoService).actualizarReclamo('REC-2026-001', { subcategoria: 'Escombros' });
    expect(component.diapositivas).toBe(anteriores);
    expect(component.frecuentes.length).toBe(6);
  });

  it('resume los reclamos del ciudadano por estado y muestra el más reciente', () => {
    const reclamoService = TestBed.inject(ReclamoService);
    let propios: { estado: string; fecha: string; folio: string }[] = [];
    reclamoService.obtenerReclamosDeUsuario(USUARIO_ADMIN_PRUEBA.id).subscribe(lista => propios = lista).unsubscribe();
    const total = component.resumenEstados.reduce((suma, grupo) => suma + grupo.cantidad, 0);
    expect(component.resumenEstados.map(g => g.etiqueta)).toEqual(['Recibidos', 'En revisión', 'En proceso', 'Cerrados']);
    expect(total).toBe(propios.length);
    expect(component.totalMisReclamos).toBe(propios.length);
    if (propios.length) {
      const masReciente = [...propios].sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
      expect(component.ultimoReclamo?.fecha).toBe(masReciente.fecha);
    } else {
      expect(component.ultimoReclamo).toBeNull();
    }
  });

  it('conserva el enlace a la plantilla del reporte frecuente', () => {
    expect(component.parametrosReporte(component.frecuentes[0])).toEqual({ plantilla: 'microbasural' });
  });

  it('el cuarto slide enlaza la guia de tipos de reclamos', () => {
    const carrusel = fixture.debugElement.children[0].componentInstance as ReportesCarouselComponent;
    carrusel.seleccionar(3);
    fixture.detectChanges();
    const lamina = fixture.nativeElement.querySelectorAll('.lamina')[3] as HTMLElement;
    const enlace = lamina.querySelector('a.mas') as HTMLAnchorElement;
    expect(enlace.getAttribute('href')).toBe('assets/docs/guia-tipos-reclamos.pdf');
    expect(enlace.getAttribute('target')).toBe('_blank');
  });

  it('agrupa los seis estados y mantiene las otras preguntas separadas', () => {
    const faq: HTMLElement = fixture.nativeElement.querySelector('app-faq');
    const preguntas = faq.querySelectorAll('details');
    expect(preguntas.length).toBe(5);
    expect(preguntas[1].querySelectorAll('dt').length).toBe(6);
    expect(preguntas[1].querySelectorAll('dd').length).toBe(6);
    const primera = preguntas[0];
    const resumen = primera.querySelector('summary')!;
    expect(primera.open).toBeFalse();
    resumen.click();
    expect(primera.open).toBeTrue();
    resumen.click();
    expect(primera.open).toBeFalse();
  });
});
