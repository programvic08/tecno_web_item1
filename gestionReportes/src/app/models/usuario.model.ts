import { RolUsuario } from './reclamo.enums';

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
  telefono: string;
  direccion: string;
  // IDNYC (documento de identidad, ver shared/utils/documentos.ts), solo dígitos.
  // No se edita desde el perfil, igual que el correo.
  idnyc?: string;
}

// DTO: solo los campos que el usuario puede modificar desde su perfil
// (el correo y el rol no se editan).
export interface ActualizarPerfilDto {
  nombre: string;
  telefono: string;
  direccion: string;
}

// DTO de inicio de sesión: lo que envía el formulario de login
export interface LoginDto {
  email: string;
  password: string;
}

// DTO de registro: lo que envía el formulario de "Crear cuenta".
// No incluye el rol a propósito: las cuentas nuevas son siempre de ciudadano.
export interface RegistroDto {
  nombre: string;
  email: string;
  password: string;
}

// DTO del alta de agentes (pantalla del administrador): además pide el IDNYC.
export interface RegistroAgenteDto extends RegistroDto {
  idnyc: string;
}

// DTO del registro público de ciudadanos: IDNYC y, opcionalmente, el teléfono.
export interface RegistroCiudadanoDto extends RegistroAgenteDto {
  telefono?: string;
}

// Cuenta creada desde el registro, tal como se guarda en localStorage
// (simula la tabla de usuarios de un backend). No guarda el rol: al leerla,
// el servicio siempre la trata como ciudadano.
export interface UsuarioRegistrado extends Omit<Usuario, 'rol'> {
  password: string;
}

// Cuenta de demostración (solo para simular el backend)
export interface CuentaPrueba extends LoginDto {
  rol: RolUsuario;
  // Texto del botón de acceso rápido cuando hay varias cuentas del mismo rol (por defecto, el rol)
  etiqueta?: string;
}

// Cuenta de agente creada por el administrador, tal como se guarda en
// localStorage (simula la tabla de usuarios). La contraseña es temporal:
// el agente puede cambiarla después desde su perfil.
export interface AgenteRegistrado {
  id: number;
  nombre: string;
  email: string;
  password: string;
  activo: boolean;
  // Opcional solo para agentes creados antes de que se pidiera el IDNYC
  idnyc?: string;
}

// Fila de la pantalla de gestión de cuentas de agentes.
export interface AgenteGestion {
  id: number;
  nombre: string;
  email: string;
  activo: boolean;
  // Las cuentas de demostración se marcan en la tabla como referencia.
  esCuentaBase: boolean;
  // Solo las cuentas de administrador quedan fuera de la eliminación.
  esAdministrador: boolean;
}

// Agente al que se le puede asignar un reclamo (lo que lista el selector del administrador)
export type AgenteAsignable = Pick<Usuario, 'id' | 'nombre'>;

// Agente con su carga de trabajo: reclamos activos (en cualquier estado menos cerrado, resuelto o rechazado)
export interface AgenteConCarga extends AgenteAsignable {
  reportesActivos?: number;
}

// Contenido (payload) del token de sesión simulado
export interface TokenPayload {
  sub: string;   // id del usuario
  rol: RolUsuario;
  iat: number;   // emitido en (segundos desde epoch)
  exp: number;   // expira en (segundos desde epoch)
}
