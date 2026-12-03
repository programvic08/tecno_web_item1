import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ReclamoService } from '../../core/services/reclamo.service';
import { AuthService } from '../../core/services/auth.service';
import { Reclamo, SIN_ASIGNAR } from '../../models/reclamo.model';
import { EstadoReclamo, MotivoDenuncia, RolUsuario } from '../../models/reclamo.enums';
import { RUTAS } from '../../core/config/navegacion.config';
import { Subscription } from 'rxjs';
import { take } from 'rxjs/operators';
import { compararPorUrgencia } from '../../shared/utils/prioridad';

@Component({
  selector: 'app-modificar-reclamo',
  templateUrl: './modificar-reclamo.component.html',
  styleUrls: ['./modificar-reclamo.component.css']
})
export class ModificarReclamoComponent implements OnInit, OnDestroy {
  readonly rutas = RUTAS;
  busquedaFolio: string = '';
  reclamo: Reclamo | null = null;
  buscado: boolean = false;
  actualizadoExito: boolean = false;
  sinPermiso: boolean = false;

  readonly EstadoReclamo = EstadoReclamo;
  nuevaObservacion: string = '';
  // Resumen que pide el diálogo "Resolver reclamo" (obligatorio; lo ve el ciudadano)
  resumenResolucion: string = '';
  readonly motivos = Object.values(MotivoDenuncia);
  motivoDenuncia: MotivoDenuncia | '' = '';
  detalleDenuncia: string = '';
  confirmandoEliminacion: boolean = false;
  eliminadoExito: boolean = false;
  private redireccion?: ReturnType<typeof setTimeout>;

  // Opciones del combobox de folios. reclamosVisibles$ ya viene filtrado por rol:
  // el administrador ve todos y el agente solo los que tiene asignados.
  opcionesReclamos: Reclamo[] = [];
  readonly esAdmin: boolean;
  private suscripciones = new Subscription();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private reclamoService: ReclamoService,
    private authService: AuthService
  ) {
    this.esAdmin = this.authService.obtenerRolActual() === RolUsuario.ADMINISTRADOR;
  }

  get agenteActual(): string {
    return this.reclamo?.agenteAsignado ?? SIN_ASIGNAR;
  }

  ngOnInit(): void {
    // Mismo orden que la bandeja: abiertos y más urgentes primero, cerrados al final
    this.suscripciones.add(
      this.reclamoService.reclamosVisibles$.subscribe(lista => {
        this.opcionesReclamos = [...lista].sort(compararPorUrgencia);
      })
    );

    this.route.queryParams.subscribe(params => {
      if (params['folio']) {
        this.busquedaFolio = params['folio'];
        this.buscarReclamo();
      }
    });
  }

  ngOnDestroy(): void {
    clearTimeout(this.redireccion);
    this.suscripciones.unsubscribe();
  }

  // Se eligió un reclamo en el combobox de folios
  elegirFolio(reclamo: Reclamo): void {
    this.busquedaFolio = reclamo.folio;
    this.buscarReclamo();
  }

  buscarReclamo(): void {
    if (!this.busquedaFolio.trim()) return;

    clearTimeout(this.redireccion);
    this.buscado = true;
    this.actualizadoExito = false;
    this.sinPermiso = false;
    this.eliminadoExito = false;

    // Solo se busca entre los reclamos que el usuario puede gestionar (el agente no encuentra los ajenos).
    // take(1) obtiene el valor actual sin dejar la suscripción abierta.
    this.reclamoService.reclamosVisibles$.pipe(take(1)).subscribe(lista => {
      const encontrado = lista.find(
        r => r.folio.toLowerCase() === this.busquedaFolio.trim().toLowerCase() ||
             r.id.toString() === this.busquedaFolio.trim()
      );

      if (encontrado) {
        this.reclamo = { ...encontrado };
        this.nuevaObservacion = '';
        this.motivoDenuncia = '';
        this.detalleDenuncia = '';
        this.confirmandoEliminacion = false;
      } else {
        this.reclamo = null;
      }
    });
  }

  get nombreCiudadano(): string {
    return this.reclamo?.usuarioId
      ? this.authService.obtenerUsuarioPorId(this.reclamo.usuarioId)?.nombre ?? 'Ciudadano no disponible'
      : 'Ciudadano no disponible';
  }

  ejecutar(accion: 'avance' | 'rechazar' | 'resolver'): void {
    if (!this.reclamo) return;
    const folio = this.reclamo.folio;
    const guardado = accion === 'avance'
      ? this.reclamoService.registrarAvance(folio, this.nuevaObservacion)
      : accion === 'rechazar'
        ? this.reclamoService.rechazarReclamo(folio, this.nuevaObservacion)
        : this.reclamoService.resolverReclamo(folio, this.resumenResolucion);
    this.sinPermiso = !guardado;
    if (guardado) {
      this.busquedaFolio = folio;
      this.buscarReclamo();
      this.actualizadoExito = true;
      if (this.reclamo?.estado === EstadoReclamo.CERRADO) {
        this.redireccion = setTimeout(() => {
          this.router.navigate([RUTAS.bandeja]);
        }, 2000);
      }
    }
  }


  abrirResolucion(dialogo: HTMLDialogElement): void {
    this.sinPermiso = false;
    this.resumenResolucion = '';
    dialogo.showModal();
  }

  // Confirmación del diálogo: cierra el reclamo con el resumen escrito
  confirmarResolucion(dialogo: HTMLDialogElement): void {
    if (!this.resumenResolucion.trim()) return;
    this.ejecutar('resolver');
    if (!this.sinPermiso) dialogo.close();
  }

  pedirConfirmacion(): void {
    if (this.motivoDenuncia) this.confirmandoEliminacion = true;
  }

  cancelarEliminacion(): void {
    this.confirmandoEliminacion = false;
  }

  denunciarYEliminar(): void {
    const motivo = this.motivoDenuncia;
    if (!this.reclamo || !motivo) return;
    const eliminado = this.reclamoService.denunciarYEliminar(this.reclamo.folio, motivo, this.detalleDenuncia);
    this.confirmandoEliminacion = false;
    this.sinPermiso = !eliminado;
    if (eliminado) {
      this.eliminadoExito = true;
      this.redireccion = setTimeout(() => {
        this.router.navigate([RUTAS.bandeja]);
      }, 2000);
    }
  }
}