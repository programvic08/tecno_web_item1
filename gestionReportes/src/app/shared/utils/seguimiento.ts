import { Reclamo } from '../../models/reclamo.model';
import { esReclamoAbierto } from './prioridad';

// Días sin movimiento a partir de los cuales un reclamo abierto se considera "sin avance"
export const DIAS_SIN_AVANCE = 7;

const MS_POR_DIA = 86400000;

// Fecha del último movimiento: la última entrada de la bitácora o, si no hay, el ingreso.
export function ultimaActividad(reclamo: Pick<Reclamo, 'fecha' | 'bitacora'>): Date {
  const ultima = reclamo.bitacora?.length ? reclamo.bitacora[reclamo.bitacora.length - 1].fecha : reclamo.fecha;
  const fecha = new Date(/^\d{4}-\d{2}-\d{2}$/.test(ultima) ? ultima + 'T00:00:00' : ultima);
  return Number.isFinite(fecha.getTime()) ? fecha : new Date(reclamo.fecha + 'T00:00:00');
}

// Reclamo abierto que no tiene movimiento hace más de DIAS_SIN_AVANCE días
export function estaSinAvance(
  reclamo: Pick<Reclamo, 'estado' | 'fecha' | 'bitacora'>,
  ahora: Date = new Date()
): boolean {
  if (!esReclamoAbierto(reclamo)) return false;
  return ahora.getTime() - ultimaActividad(reclamo).getTime() > DIAS_SIN_AVANCE * MS_POR_DIA;
}
