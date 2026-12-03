import { RUTAS } from '../../core/config/navegacion.config';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { ReclamoService } from '../../core/services/reclamo.service';
import { AuthService } from '../../core/services/auth.service';
import { Reclamo } from '../../models/reclamo.model';
import { EstadoReclamo, PrioridadReclamo, RolUsuario } from '../../models/reclamo.enums';
import { AgenteAsignable, AgenteConCarga } from '../../models/usuario.model';
import { compararPorUrgencia, esReclamoAbierto } from '../../shared/utils/prioridad';
import { DIAS_SIN_AVANCE, estaSinAvance } from '../../shared/utils/seguimiento';

// Filtro extra que llega desde el resumen del inicio (no tiene selector propio)
export type FiltroAtencion = '' | 'abiertos' | 'sin-avance';

@Component({
  selector: 'app-bandeja-reclamos',
  templateUrl: './bandeja-reclamos.component.html',
  styleUrls: ['./bandeja-reclamos.component.css']
})
export class BandejaReclamosComponent implements OnInit, OnDestroy {
  readonly rutas = RUTAS;
  reclamos: Reclamo[] = [];
  
  filtroEstado: string = 'Todos';
  filtroCategoria: string = 'Todas';
  filtroPrioridad: string = 'Todas';
  filtroUbicacion: string = '';
  // Solo para el administrador: ver todos, los que faltan por asignar o los que tiene asignados él
  filtroAsignacion: string = 'Todos';
  readonly opcionesAsignacion: string[] = ['Todos', 'Sin asignar', 'Asignados a mí'];
  filtroAtencion: FiltroAtencion = '';

  // Las listas se derivan de los enums y del servicio: si se agrega un estado o categoría, aparece sola.
  estados: string[] = ['Todos', ...Object.values(EstadoReclamo)];
  categorias: string[] = ['Todas'];
  prioridades: string[] = ['Todas', ...Object.values(PrioridadReclamo)];

  // Solo el administrador asigna; el agente ve únicamente los reclamos que tiene asignados
  esAdmin = false;
  agentes: AgenteAsignable[] = [];
  // Los mismos agentes con su cantidad de reclamos activos (lo que muestra el selector de asignación)
  agentesConCarga: AgenteConCarga[] = [];
  usuarioId: number | null = null;
  readonly EstadoReclamo = EstadoReclamo;

  // Paginación: la tabla muestra de a 10 reclamos y crece con la página (sin scroll interno)
  readonly porPagina = 10;
  pagina = 1;

  private suscripciones = new Subscription();

  constructor(
    private reclamoService: ReclamoService,
    private authService: AuthService,
    private route: ActivatedRoute
  ) {
    this.categorias = ['Todas', ...this.reclamoService.getCategorias().map(c => c.nombre)];
    this.esAdmin = this.authService.obtenerRolActual() === RolUsuario.ADMINISTRADOR;
    this.agentes = this.authService.obtenerAgentes();
    this.usuarioId = this.authService.obtenerUsuarioActual()?.id ?? null;
    this.actualizarCarga();
  }

  ngOnInit(): void {
    this.aplicarFiltrosDeLaUrl();

    // reclamosVisibles$ ya viene filtrado según el rol (admin: todos; agente: los suyos)
    this.suscripciones.add(
      this.reclamoService.reclamosVisibles$.subscribe(data => {
        this.reclamos = data;
        this.actualizarCarga();
      })
    );
  }

  ngOnDestroy(): void {
    this.suscripciones.unsubscribe();
  }

  // Las tarjetas del resumen del inicio abren la bandeja con filtros en la URL
  // (ej: /bandeja-reclamos?prioridad=Urgente&atencion=abiertos). Solo se aceptan valores conocidos.
  private aplicarFiltrosDeLaUrl(): void {
    const parametros = this.route.snapshot.queryParamMap;
    const estado = parametros.get('estado');
    const prioridad = parametros.get('prioridad');
    const asignacion = parametros.get('asignacion');
    const atencion = parametros.get('atencion');
    if (estado && this.estados.includes(estado)) this.filtroEstado = estado;
    if (prioridad && this.prioridades.includes(prioridad)) this.filtroPrioridad = prioridad;
    if (this.esAdmin && asignacion && this.opcionesAsignacion.includes(asignacion)) this.filtroAsignacion = asignacion;
    if (atencion === 'abiertos' || atencion === 'sin-avance') this.filtroAtencion = atencion;
  }

  get textoFiltroAtencion(): string {
    return this.filtroAtencion === 'sin-avance'
      ? `reclamos abiertos sin avance hace más de ${DIAS_SIN_AVANCE} días`
      : 'reclamos abiertos';
  }

  quitarFiltroAtencion(): void {
    this.filtroAtencion = '';
    this.reiniciarPagina();
  }

  // Un reclamo cerrado ya no se gestiona: en la tabla se ofrece solo verlo
  esAbierto(reclamo: Reclamo): boolean {
    return esReclamoAbierto(reclamo);
  }


  // Los más urgentes (mayor puntaje) primero; los cerrados al final
  get reclamosFiltrados(): Reclamo[] {
    return this.reclamos.filter(r => {
      const cumpleEstado = this.filtroEstado === 'Todos' || r.estado === this.filtroEstado;
      const cumpleCat = this.filtroCategoria === 'Todas' || r.categoria === this.filtroCategoria;
      const cumplePrio = this.filtroPrioridad === 'Todas' || r.prioridad === this.filtroPrioridad;
      const cumpleUbi = !this.filtroUbicacion || r.ubicacion.toLowerCase().includes(this.filtroUbicacion.toLowerCase());
      const cumpleAsignacion = !this.esAdmin
        || this.filtroAsignacion === 'Todos'
        || (this.filtroAsignacion === 'Sin asignar' && !r.agenteId)
        || (this.filtroAsignacion === 'Asignados a mí' && this.usuarioId !== null && r.agenteId === this.usuarioId);

      const cumpleAtencion = this.filtroAtencion === ''
        || (this.filtroAtencion === 'abiertos' && esReclamoAbierto(r))
        || (this.filtroAtencion === 'sin-avance' && estaSinAvance(r));

      return cumpleEstado && cumpleCat && cumplePrio && cumpleUbi && cumpleAsignacion && cumpleAtencion;
    }).sort(compararPorUrgencia);
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.reclamosFiltrados.length / this.porPagina));
  }

  // Si un filtro deja menos páginas, se muestra la última disponible
  get paginaActual(): number {
    return Math.min(this.pagina, this.totalPaginas);
  }

  get reclamosPagina(): Reclamo[] {
    const inicio = (this.paginaActual - 1) * this.porPagina;
    return this.reclamosFiltrados.slice(inicio, inicio + this.porPagina);
  }

  get primeroMostrado(): number {
    return this.reclamosFiltrados.length ? (this.paginaActual - 1) * this.porPagina + 1 : 0;
  }

  get ultimoMostrado(): number {
    return Math.min(this.paginaActual * this.porPagina, this.reclamosFiltrados.length);
  }

  irAPagina(pagina: number): void {
    this.pagina = Math.min(Math.max(1, pagina), this.totalPaginas);
  }

  // Al cambiar un filtro se vuelve a la primera página
  reiniciarPagina(): void {
    this.pagina = 1;
  }

  // Reclamos activos del agente: los que no están cerrados, resueltos ni rechazados
  reportesActivosDe(agenteId: number): number {
    return this.reclamos.filter(r => r.agenteId === agenteId && esReclamoAbierto(r)).length;
  }

  actualizarCarga(): void {
    this.agentesConCarga = this.agentes.map(a => ({ ...a, reportesActivos: this.reportesActivosDe(a.id) }));
  }

  // El nombre se toma del perfil vigente del agente (si cambió su nombre, aquí se refleja)
  nombreAgente(reclamo: Reclamo): string {
    return this.agentes.find(a => a.id === reclamo.agenteId)?.nombre ?? reclamo.agenteAsignado;
  }

  // Lo llama el selector de agente (combobox) del administrador al elegir una opción
  asignar(folio: string, agente: AgenteAsignable): void {
    this.reclamoService.asignarAgente(folio, agente);
  }

  asignarme(folio: string): void {
    const usuario = this.authService.obtenerUsuarioActual();
    if (usuario) {
      this.reclamoService.asignarAgente(folio, { id: usuario.id, nombre: usuario.nombre });
    }
  }
}