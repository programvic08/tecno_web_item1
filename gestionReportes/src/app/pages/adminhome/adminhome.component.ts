import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { RUTAS } from '../../core/config/navegacion.config';
import { AuthService } from '../../core/services/auth.service';
import { ReclamoService } from '../../core/services/reclamo.service';
import { EstadoReclamo, PrioridadReclamo, RolUsuario } from '../../models/reclamo.enums';
import { Reclamo } from '../../models/reclamo.model';
import { esReclamoAbierto } from '../../shared/utils/prioridad';
import { DIAS_SIN_AVANCE, estaSinAvance } from '../../shared/utils/seguimiento';

// Tarjeta del resumen: cuántos reclamos cumplen una condición y el filtro de la bandeja
// que muestra exactamente esos reclamos (se envía como parámetros de la URL).
export interface TarjetaResumen {
  etiqueta: string;
  cantidad: number;
  filtros: Record<string, string>;
  tono: string;   // color de la tarjeta (clase resumen-estado--<tono>)
}

@Component({
  selector: 'app-adminhome',
  templateUrl: './adminhome.component.html',
  styleUrls: ['./adminhome.component.css']
})
export class AdminhomeComponent implements OnInit, OnDestroy {
  readonly rutas = RUTAS;

  // Panel compartido por el administrador y el agente; cambian los textos según el rol
  readonly esAdmin: boolean;

  // Resumen de la bandeja: el administrador ve todos los reclamos y el agente solo los suyos
  resumen: TarjetaResumen[] = [];
  private suscripciones = new Subscription();

  constructor(authService: AuthService, private reclamoService: ReclamoService) {
    this.esAdmin = authService.obtenerRolActual() === RolUsuario.ADMINISTRADOR;
  }

  ngOnInit(): void {
    this.suscripciones.add(
      this.reclamoService.reclamosVisibles$.subscribe(reclamos => {
        this.resumen = this.armarResumen(reclamos);
      })
    );
  }

  ngOnDestroy(): void {
    this.suscripciones.unsubscribe();
  }

  private armarResumen(reclamos: Reclamo[]): TarjetaResumen[] {
    const abiertos = reclamos.filter(r => esReclamoAbierto(r));
    const contar = (condicion: (r: Reclamo) => boolean) => abiertos.filter(condicion).length;

    const primera: TarjetaResumen = this.esAdmin
      ? { etiqueta: 'Sin asignar', cantidad: contar(r => !r.agenteId), filtros: { asignacion: 'Sin asignar' }, tono: 'recibido' }
      : {
        etiqueta: 'En revisión', cantidad: contar(r => r.estado === EstadoReclamo.EN_REVISION),
        filtros: { estado: EstadoReclamo.EN_REVISION }, tono: 'recibido'
      };

    return [
      primera,
      {
        etiqueta: 'En proceso', cantidad: contar(r => r.estado === EstadoReclamo.EN_PROCESO),
        filtros: { estado: EstadoReclamo.EN_PROCESO }, tono: 'en-proceso'
      },
      {
        etiqueta: 'Urgentes', cantidad: contar(r => r.prioridad === PrioridadReclamo.URGENTE),
        filtros: { prioridad: PrioridadReclamo.URGENTE, atencion: 'abiertos' }, tono: 'urgente'
      },
      {
        etiqueta: `Sin avance hace +${DIAS_SIN_AVANCE} días`, cantidad: contar(r => estaSinAvance(r)),
        filtros: { atencion: 'sin-avance' }, tono: 'sin-avance'
      }
    ];
  }
}
