// Documento de identidad de las cuentas: IDNYC, la tarjeta de identificación
// municipal de Nueva York. La ciudad no publica el formato del número, así que en
// este proyecto se usa la convención de 9 dígitos (se puede escribir con o sin
// espacios: "123 456 789" o "123456789"). Para cambiar la regla, editar este archivo.

// Patrón para el atributo pattern del formulario (Angular lo ancla al inicio y al final)
export const PATRON_IDNYC = '\\s*\\d{3}\\s?\\d{3}\\s?\\d{3}\\s*';

// Se guarda solo con dígitos, sin espacios
export function normalizarIdnyc(valor: string): string {
  return (valor ?? '').replace(/\s+/g, '');
}

// '' si el IDNYC es válido; si no, el mensaje de error
export function errorIdnyc(valor: string): string {
  const numero = normalizarIdnyc(valor);
  if (!numero) return 'El IDNYC es obligatorio.';
  if (!/^\d{9}$/.test(numero)) return 'El IDNYC debe tener 9 dígitos.';
  if (/^0+$/.test(numero)) return 'El IDNYC ingresado no es válido.';
  return '';
}

// Para mostrar agrupado de a tres: "123 456 789"
export function formatearIdnyc(numero: string | undefined): string {
  if (!numero) return '';
  return /^\d{9}$/.test(numero) ? numero.replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3') : numero;
}
