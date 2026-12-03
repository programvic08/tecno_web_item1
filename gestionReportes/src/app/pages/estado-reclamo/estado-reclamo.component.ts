import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { take } from 'rxjs/operators';
import { ReclamoService } from '../../core/services/reclamo.service';
import { AuthService } from '../../core/services/auth.service';
import { Reclamo } from '../../models/reclamo.model';
import { EstadoReclamo } from '../../models/reclamo.enums';
import { formatearFecha } from '../../shared/utils/fechas';
import { RUTAS } from '../../core/config/navegacion.config';

interface HitoTimeline {
  titulo: string;
  fecha: string;
  descripcion: string;
  completado: boolean;
  actual: boolean;
}

interface PasoTimeline {
  estado: EstadoReclamo;
  titulo: string;
  desc: string;
}

// Flujo normal de un reclamo. El rechazo y el cierre son finales y se agregan aparte.
const PASOS_TIMELINE: PasoTimeline[] = [
  { estado: EstadoReclamo.RECIBIDO, titulo: 'Solicitud recibida', desc: 'El sistema registró con éxito el reporte ciudadano.' },
  { estado: EstadoReclamo.EN_REVISION, titulo: 'En revisión técnica', desc: 'Asignado a inspección municipal y validación de antecedentes.' },
  { estado: EstadoReclamo.EN_PROCESO, titulo: 'En proceso de solución', desc: 'Cuadrilla o departamento operativo desplegado en el sector.' },
  { estado: EstadoReclamo.RESUELTO, titulo: 'Resolución completada', desc: 'Trabajos finalizados y verificación conforme.' }
];

@Component({
  selector: 'app-estado-reclamo',
  templateUrl: './estado-reclamo.component.html',
  styleUrls: ['./estado-reclamo.component.css']
})
export class EstadoReclamoComponent implements OnInit, OnDestroy {
  readonly rutaHistorial = RUTAS.historial;
  busquedaFolio: string = '';
  reclamoEncontrado: Reclamo | null = null;
  buscado: boolean = false;
  timeline: HitoTimeline[] = [];

  // Opciones del combobox de folios: los reclamos del propio ciudadano.
  misReclamos: Reclamo[] = [];
  private suscripciones = new Subscription();

  constructor(
    private route: ActivatedRoute,
    private reclamoService: ReclamoService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const usuarioId = this.authService.obtenerUsuarioActual()?.id;
    this.suscripciones.add(
      this.reclamoService.obtenerReclamosDeUsuario(usuarioId).subscribe(lista => {
        // Los más recientes primero
        this.misReclamos = [...lista].sort((a, b) => b.fecha.localeCompare(a.fecha));
      })
    );

    // Si la ruta trae parámetro de folio (ej: /estado-reclamo?folio=REC-2026-101)
    this.suscripciones.add(
      this.route.queryParams.subscribe(params => {
        if (params['folio']) {
          this.busquedaFolio = params['folio'];
          this.buscarReclamo();
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.suscripciones.unsubscribe();
  }

  // Se eligió un reclamo en el combobox de folios
  elegirFolio(reclamo: Reclamo): void {
    this.busquedaFolio = reclamo.folio;
    this.buscarReclamo();
  }

  buscarReclamo(): void {
    const termino = this.busquedaFolio.trim().toLowerCase();
    if (!termino) return;

    this.buscado = true;
    const usuarioId = this.authService.obtenerUsuarioActual()?.id;

    // Solo se buscan los reclamos del propio ciudadano. take(1) lee la lista una vez y
    // cierra la suscripción (antes cada búsqueda dejaba una abierta).
    this.reclamoService.obtenerReclamosDeUsuario(usuarioId).pipe(take(1)).subscribe(lista => {
      this.reclamoEncontrado = lista.find(
        r => r.folio.toLowerCase() === termino || r.id.toString() === termino
      ) ?? null;

      if (this.reclamoEncontrado) {
        this.generarTimeline(this.reclamoEncontrado);
      } else {
        this.timeline = [];
      }
    });
  }

  generarTimeline(reclamo: Reclamo): void {
    const esRechazado = reclamo.estado === EstadoReclamo.RECHAZADO || reclamo.resultadoCierre === 'Rechazado';
    const esCerrado = reclamo.estado === EstadoReclamo.CERRADO || esRechazado;
    const terminado = esCerrado || reclamo.estado === EstadoReclamo.RESUELTO;

    // Un rechazo ocurre durante la revisión: solo constan la recepción y la revisión.
    const pasos = esRechazado ? PASOS_TIMELINE.slice(0, 2) : PASOS_TIMELINE;

    // Los pasos anteriores al actual están completados; el actual está "en curso".
    // Si el reclamo ya terminó, todos los pasos quedan completados.
    const indiceActual = terminado
      ? pasos.length
      : pasos.findIndex(paso => paso.estado === reclamo.estado);

    const hitos: HitoTimeline[] = pasos.map((paso, i) => {
      const completado = i < indiceActual;
      const actual = i === indiceActual;
      const resumenCierre = paso.estado === EstadoReclamo.RESUELTO
        ? this.observacionDe(reclamo, EstadoReclamo.RESUELTO)
        : '';
      return {
        titulo: paso.titulo,
        fecha: this.fechaDelHito(reclamo, paso.estado, completado, actual),
        descripcion: resumenCierre || paso.desc,
        completado,
        actual
      };
    });

    if (esCerrado) {
      const motivo = esRechazado ? this.observacionDe(reclamo, EstadoReclamo.RECHAZADO) : '';
      hitos.push({
        titulo: esRechazado ? 'Reclamo rechazado' : 'Reclamo cerrado',
        fecha: formatearFecha(esRechazado
          ? this.fechaBitacora(reclamo, EstadoReclamo.RECHAZADO)
          : reclamo.fechaResolucion ?? this.fechaBitacora(reclamo, EstadoReclamo.CERRADO)) || 'Sin fecha registrada',
        descripcion: esRechazado
          ? (motivo ? 'Motivo: ' + motivo : 'La solicitud fue revisada y no pudo ser acogida.')
          : 'El caso se dio por finalizado.',
        completado: true,
        actual: true
      });
    }

    this.timeline = hitos;
  }

  // Solo se muestran fechas que existen de verdad: la de registro, la de la bitácora
  // (cuando el reclamo entró a ese estado) o la de resolución.
  private fechaDelHito(reclamo: Reclamo, estado: EstadoReclamo, completado: boolean, actual: boolean): string {
    if (!completado && !actual) return 'Pendiente';
    const fecha = formatearFecha(estado === EstadoReclamo.RECIBIDO
      ? reclamo.fecha
      : estado === EstadoReclamo.RESUELTO
        ? reclamo.fechaResolucion ?? this.fechaBitacora(reclamo, estado)
        : this.fechaBitacora(reclamo, estado));
    if (actual) return fecha ? 'En curso desde ' + fecha : 'En curso';
    return fecha || 'Completado';
  }

  // Fecha (marca ISO) de la primera entrada de la bitácora con ese estado
  private fechaBitacora(reclamo: Reclamo, estado: EstadoReclamo): string {
    return reclamo.bitacora?.find(e => e.estado === estado)?.fecha ?? '';
  }

  // Observación de la última entrada con ese estado (resumen de la solución o motivo del rechazo)
  private observacionDe(reclamo: Reclamo, estado: EstadoReclamo): string {
    const entradas = reclamo.bitacora?.filter(e => e.estado === estado) ?? [];
    return entradas.length ? entradas[entradas.length - 1].observacion : '';
  }
}
