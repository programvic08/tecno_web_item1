import { Pipe, PipeTransform } from '@angular/core';
import { formatearFecha } from '../utils/fechas';

// {{ reclamo.fecha | fechaCorta }}       -> 10-09-2026
// {{ entrada.fecha | fechaCorta:true }}  -> 10-09-2026 14:30
@Pipe({ name: 'fechaCorta' })
export class FechaCortaPipe implements PipeTransform {
  transform(valor: string | null | undefined, conHora = false): string {
    return formatearFecha(valor, conHora);
  }
}
