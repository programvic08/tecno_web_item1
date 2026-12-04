import { EstadoReclamo } from '../../models/reclamo.enums';
import { estaSinAvance, ultimaActividad } from './seguimiento';

describe('Seguimiento de reclamos', () => {
  const ahora = new Date(2026, 11, 3, 12, 0);

  it('usa la última entrada de la bitácora como última actividad', () => {
    const fecha = ultimaActividad({
      fecha: '2026-11-01',
      bitacora: [{ fecha: new Date(2026, 10, 30).toISOString(), autor: 'A', estado: 'En proceso', observacion: '' }]
    });
    expect(fecha.getDate()).toBe(30);
  });

  it('marca sin avance solo a los reclamos abiertos con más de 7 días sin movimiento', () => {
    expect(estaSinAvance({ estado: EstadoReclamo.RECIBIDO, fecha: '2026-11-20' }, ahora)).toBeTrue();
    expect(estaSinAvance({ estado: EstadoReclamo.RECIBIDO, fecha: '2026-12-01' }, ahora)).toBeFalse();
    expect(estaSinAvance({ estado: EstadoReclamo.CERRADO, fecha: '2026-10-01' }, ahora)).toBeFalse();
  });
});
