import { errorFechaNoFutura, fechaActualLocal, formatearFecha } from './fechas';

describe('Fechas compartidas', () => {
  it('obtiene el limite en hora local y acepta la fecha actual', () => {
    expect(errorFechaNoFutura(fechaActualLocal())).toBe('');
    expect(errorFechaNoFutura(fechaActualLocal('date'), 'date')).toBe('');
    expect(fechaActualLocal('date').length).toBe(10);
  });
  it('mantiene los campos vacios opcionales', () => {
    expect(errorFechaNoFutura('')).toBe('');
  });
  it('rechaza fechas futuras con y sin hora', () => {
    expect(errorFechaNoFutura('2999-01-01', 'date')).not.toBe('');
    expect(errorFechaNoFutura('2999-01-01T10:00')).not.toBe('');
  });
  it('rechaza formatos y fechas calendario invalidos', () => {
    expect(errorFechaNoFutura('invalida')).not.toBe('');
    expect(errorFechaNoFutura('2026-02-30', 'date')).not.toBe('');
  });
  it('acepta fechas pasadas', () => {
    expect(errorFechaNoFutura('2020-01-01', 'date')).toBe('');
    expect(errorFechaNoFutura('2020-01-01T12:34')).toBe('');
  });
});

describe('formatearFecha', () => {
  it('muestra las fechas como DD-MM-AAAA', () => {
    expect(formatearFecha('2026-09-10')).toBe('10-09-2026');
    expect(formatearFecha('2026-12-03T17:37')).toBe('03-12-2026');
  });
  it('agrega la hora solo cuando se pide y existe', () => {
    expect(formatearFecha('2026-12-03T17:37', true)).toBe('03-12-2026 17:37');
    expect(formatearFecha('2026-12-03', true)).toBe('03-12-2026');
  });
  it('pasa a hora local las marcas ISO con zona horaria', () => {
    const local = new Date(2026, 11, 3, 9, 5);
    expect(formatearFecha(local.toISOString(), true)).toBe('03-12-2026 09:05');
  });
  it('deja vacíos los valores vacíos y sin cambios los que no reconoce', () => {
    expect(formatearFecha(undefined)).toBe('');
    expect(formatearFecha('Sin fecha')).toBe('Sin fecha');
  });
});
