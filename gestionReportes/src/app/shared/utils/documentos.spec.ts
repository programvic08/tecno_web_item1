import { errorIdnyc, formatearIdnyc, normalizarIdnyc } from './documentos';

describe('IDNYC', () => {
  it('acepta 9 dígitos con o sin espacios', () => {
    expect(errorIdnyc('123456789')).toBe('');
    expect(errorIdnyc('123 456 789')).toBe('');
    expect(normalizarIdnyc(' 123 456 789 ')).toBe('123456789');
  });

  it('rechaza números incompletos, con letras o en ceros', () => {
    expect(errorIdnyc('12345678')).toBe('El IDNYC debe tener 9 dígitos.');
    expect(errorIdnyc('12345678A')).toBe('El IDNYC debe tener 9 dígitos.');
    expect(errorIdnyc('000000000')).toBe('El IDNYC ingresado no es válido.');
    expect(errorIdnyc('')).toBe('El IDNYC es obligatorio.');
  });

  it('se muestra agrupado de a tres dígitos', () => {
    expect(formatearIdnyc('123456789')).toBe('123 456 789');
    expect(formatearIdnyc(undefined)).toBe('');
  });
});
