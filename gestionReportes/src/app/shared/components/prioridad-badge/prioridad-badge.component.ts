import { Component, Input } from '@angular/core';
import { PrioridadReclamo } from '../../../models/reclamo.enums';

// Indicador de prioridad: mismo formato que app-status-badge (estilos en styles.css,
// sección "Componente compartido: indicador de estado y prioridad").
@Component({
  selector: 'app-prioridad-badge',
  template: `<span class="badge" [ngClass]="obtenerClase()">{{ prioridad }}</span>`
})
export class PrioridadBadgeComponent {
  @Input() prioridad!: string;

  obtenerClase(): string {
    switch (this.prioridad) {
      case PrioridadReclamo.URGENTE:
        return 'prioridad-urgente';
      case PrioridadReclamo.ALTA:
        return 'prioridad-alta';
      case PrioridadReclamo.MEDIA:
        return 'prioridad-media';
      default:
        return 'prioridad-baja';
    }
  }
}
