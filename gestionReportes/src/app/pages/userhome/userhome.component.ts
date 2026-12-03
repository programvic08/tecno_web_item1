import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Subscription } from 'rxjs';
import { ReclamoService } from '../../core/services/reclamo.service';
import { AuthService } from '../../core/services/auth.service';
import { Reclamo } from '../../models/reclamo.model';
import { EstadoReclamo } from '../../models/reclamo.enums';
import { RUTAS } from '../../core/config/navegacion.config';
import { ReporteComun } from '../../models/reporte-comun.model';
import { DIAPOSITIVAS_HOME } from '../../core/config/diapositivas-home.config';
import { PREGUNTAS_FRECUENTES } from '../../core/config/preguntas-frecuentes.config';
import { buscarPlantilla } from '../../core/config/plantillas-reclamo.config';

// Cuántos reportes comunes se muestran en las cartas deslizables
const LIMITE_FRECUENTES = 6;

// Tarjeta del bloque "Mis reclamos": cuántos reclamos hay en un grupo de estados.
// El enlace lleva al historial filtrado por el estado indicado.
interface ResumenEstado {
  etiqueta: string;
  cantidad: number;
  filtro: EstadoReclamo;
  tono: string;   // color de la tarjeta (clase resumen-estado--<tono>)
}

// Los tres estados finales se cuentan juntos como "Cerrados"
const GRUPOS_ESTADO: { etiqueta: string; estados: EstadoReclamo[]; filtro: EstadoReclamo; tono: string }[] = [
  { etiqueta: 'Recibidos', estados: [EstadoReclamo.RECIBIDO], filtro: EstadoReclamo.RECIBIDO, tono: 'recibido' },
  { etiqueta: 'En revisión', estados: [EstadoReclamo.EN_REVISION], filtro: EstadoReclamo.EN_REVISION, tono: 'recibido' },
  { etiqueta: 'En proceso', estados: [EstadoReclamo.EN_PROCESO], filtro: EstadoReclamo.EN_PROCESO, tono: 'en-proceso' },
  {
    etiqueta: 'Cerrados',
    estados: [EstadoReclamo.CERRADO, EstadoReclamo.RESUELTO, EstadoReclamo.RECHAZADO],
    filtro: EstadoReclamo.CERRADO,
    tono: 'cerrado'
  }
];

@Component({
  selector: 'app-userhome',
  templateUrl: './userhome.component.html',
  styleUrls: ['./userhome.component.css']
})
export class UserhomeComponent implements OnInit, OnDestroy {

  readonly rutaCrear = RUTAS.crear;
  readonly rutaHistorial = RUTAS.historial;
  readonly rutaEstado = RUTAS.estado;

  readonly diapositivas = DIAPOSITIVAS_HOME;
  readonly preguntasFrecuentes = PREGUNTAS_FRECUENTES;
  frecuentes: ReporteComun[] = [];

  // Bloque "Mis reclamos": resumen por estado y el reclamo más reciente del ciudadano
  totalMisReclamos = 0;
  resumenEstados: ResumenEstado[] = [];
  ultimoReclamo: Reclamo | null = null;

  @ViewChild('reportesFrecuentes') reportesFrecuentes?: ElementRef<HTMLElement>;

  // Pista desplazable de las cartas
  @ViewChild('pista') pista?: ElementRef<HTMLDivElement>;

  private suscripciones = new Subscription();

  constructor(
    private reclamoService: ReclamoService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.suscripciones.add(
      this.reclamoService.obtenerReportesComunes().subscribe(reportes => {
        this.frecuentes = reportes
          .filter(reporte => reporte.subcategoria !== '')
          .slice(0, LIMITE_FRECUENTES);
      })
    );

    const usuarioId = this.authService.obtenerUsuarioActual()?.id;
    this.suscripciones.add(
      this.reclamoService.obtenerReclamosDeUsuario(usuarioId).subscribe(reclamos => {
        this.totalMisReclamos = reclamos.length;
        this.resumenEstados = GRUPOS_ESTADO.map(grupo => ({
          etiqueta: grupo.etiqueta,
          filtro: grupo.filtro,
          tono: grupo.tono,
          cantidad: reclamos.filter(r => grupo.estados.includes(r.estado)).length
        }));
        this.ultimoReclamo = [...reclamos]
          .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id)[0] ?? null;
      })
    );
  }

  ngOnDestroy(): void {
    this.suscripciones.unsubscribe();
  }

  parametrosReporte(reporte: ReporteComun): Record<string, string> {
    const plantilla = buscarPlantilla(reporte.categoria, reporte.subcategoria);
    return plantilla ? { plantilla: plantilla.id } : {
      categoria: reporte.categoria,
      subcategoria: reporte.subcategoria
    };
  }

  // Desplaza las cartas un paso a la izquierda (-1) o a la derecha (1)
  desplazar(direccion: number): void {
    this.pista?.nativeElement.scrollBy({ left: direccion * 320, behavior: 'smooth' });
  }

  irASeccion(seccion: string): void {
    if (seccion === 'reportes-frecuentes') {
      const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.reportesFrecuentes?.nativeElement.scrollIntoView({
        behavior: reducirMovimiento ? 'auto' : 'smooth', block: 'start'
      });
    }
  }
}
