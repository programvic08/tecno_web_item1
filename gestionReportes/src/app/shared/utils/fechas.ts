export type TipoFecha = 'date' | 'datetime-local';

export function fechaActualLocal(tipo: TipoFecha = 'datetime-local'): string {
  const ahora = new Date();
  const local = new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, tipo === 'date' ? 10 : 16);
}

// Los campos vacios siguen siendo opcionales; required se valida por separado.
export function errorFechaNoFutura(valor: string | null | undefined, tipo: TipoFecha = 'datetime-local'): string {
  if (!valor) return '';
  const patron = tipo === 'date' ? /^\d{4}-\d{2}-\d{2}$/ : /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?$/;
  const fecha = new Date(tipo === 'date' ? valor + 'T00:00:00' : valor);
  const [anio, mes, dia] = valor.slice(0, 10).split('-').map(Number);
  if (!patron.test(valor) || !Number.isFinite(fecha.getTime()) ||
      fecha.getFullYear() !== anio || fecha.getMonth() + 1 !== mes || fecha.getDate() !== dia) {
    return 'La fecha ingresada no es valida.';
  }
  return fecha.getTime() > Date.now() ? 'La fecha y hora no puede ser posterior al momento actual.' : '';
}

const dos = (n: number): string => String(n).padStart(2, '0');

// Formato de fechas que se muestra en toda la app: DD-MM-AAAA (y la hora, si se pide).
// Acepta 'AAAA-MM-DD', 'AAAA-MM-DDTHH:mm' (hora local, como la de los inputs) y
// marcas ISO con zona horaria (como las de la bitácora), que se pasan a hora local.
export function formatearFecha(valor: string | null | undefined, conHora = false): string {
  if (!valor) return '';
  if (/(Z|[+-]\d{2}:\d{2})$/.test(valor)) {
    const fecha = new Date(valor);
    if (!Number.isFinite(fecha.getTime())) return valor;
    const dia = `${dos(fecha.getDate())}-${dos(fecha.getMonth() + 1)}-${fecha.getFullYear()}`;
    return conHora ? `${dia} ${dos(fecha.getHours())}:${dos(fecha.getMinutes())}` : dia;
  }
  const partes = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(valor);
  if (!partes) return valor;
  const [, anio, mes, dia, hora, minutos] = partes;
  const texto = `${dia}-${mes}-${anio}`;
  return conHora && hora ? `${texto} ${hora}:${minutos}` : texto;
}
