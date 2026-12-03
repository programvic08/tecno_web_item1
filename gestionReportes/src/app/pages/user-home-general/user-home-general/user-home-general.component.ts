import { Component, ElementRef } from '@angular/core';
import { RUTAS } from '../../../core/config/navegacion.config';

interface ServicioMunicipal {
  icono: string;
  titulo: string;
  descripcion: string;
  agencia: string;
}

interface PasoProceso {
  titulo: string;
  descripcion: string;
}

interface EtapaEjemplo {
  titulo: string;
  detalle: string;
  estado: 'hecha' | 'actual' | 'pendiente';
}

interface EstadoReclamo {
  nombre: string;
  clase: 'recibido' | 'proceso' | 'resuelto' | 'cerrado' | 'rechazado';
}

/**
 * Vista pública de presentación (sin sesión).
 * Su única salida es el login: tanto "Login" como "Sign Up" apuntan a RUTAS.login.
 * Todo el contenido vive en las listas de abajo para poder editarlo sin tocar la plantilla.
 */
@Component({
  selector: 'app-user-home-general',
  templateUrl: './user-home-general.component.html'
})
export class UserHomeGeneralComponent {
  readonly rutas = RUTAS;

  readonly servicios: ServicioMunicipal[] = [
    {
      icono: 'delete',
      titulo: 'Limpieza y residuos',
      descripcion: 'Recolección de basura y reciclaje, y limpieza de calles y aceras.',
      agencia: 'Dept. of Sanitation (DSNY)'
    },
    {
      icono: 'traffic',
      titulo: 'Calles y tránsito',
      descripcion: 'Baches, semáforos, señales, alumbrado de calles y puentes.',
      agencia: 'Dept. of Transportation (NYC DOT)'
    },
    {
      icono: 'park',
      titulo: 'Parques y árboles',
      descripcion: 'Mantenimiento de parques, plazas, juegos infantiles y arbolado.',
      agencia: 'NYC Parks'
    },
    {
      icono: 'water_drop',
      titulo: 'Agua y alcantarillado',
      descripcion: 'Suministro de agua, hidrantes, desagües y cuidado del entorno.',
      agencia: 'Dept. of Environmental Protection (DEP)'
    },
    {
      icono: 'apartment',
      titulo: 'Vivienda y edificios',
      descripcion: 'Condiciones de las viviendas y seguridad de las construcciones.',
      agencia: 'HPD y Dept. of Buildings (DOB)'
    },
    {
      icono: 'support_agent',
      titulo: 'Información y atención',
      descripcion: 'Canal para consultas no urgentes sobre los servicios de la ciudad.',
      agencia: 'NYC 311'
    }
  ];

  readonly pasos: PasoProceso[] = [
    {
      titulo: 'Ingresa o crea tu cuenta',
      descripcion: 'Con tu cuenta puedes registrar reclamos y consultar tu historial.'
    },
    {
      titulo: 'Describe el problema',
      descripcion: 'Elige la categoría, indica la dirección y agrega una foto como evidencia.'
    },
    {
      titulo: 'Un agente lo atiende',
      descripcion: 'El equipo municipal revisa tu reclamo, lo asigna y define su prioridad.'
    },
    {
      titulo: 'Sigue el avance',
      descripcion: 'Consulta el estado de tu reclamo hasta que quede resuelto.'
    }
  ];

  readonly estados: EstadoReclamo[] = [
    { nombre: 'Recibido', clase: 'recibido' },
    { nombre: 'En proceso', clase: 'proceso' },
    { nombre: 'Resuelto', clase: 'resuelto' },
    { nombre: 'Cerrado', clase: 'cerrado' },
    { nombre: 'Rechazado', clase: 'rechazado' }
  ];

  readonly etapasEjemplo: EtapaEjemplo[] = [
    { titulo: 'Recibido', detalle: 'Tu reclamo fue registrado con su dirección y foto.', estado: 'hecha' },
    { titulo: 'En proceso', detalle: 'Un agente municipal está trabajando en el arreglo.', estado: 'actual' },
    { titulo: 'Resuelto', detalle: 'Recibirás el aviso cuando el problema esté solucionado.', estado: 'pendiente' }
  ];

  readonly distritos: string[] = ['Manhattan', 'Brooklyn', 'Queens', 'The Bronx', 'Staten Island'];

  constructor(private readonly host: ElementRef<HTMLElement>) {}

  /** Desplaza la página hasta una sección sin cambiar la URL (un href="#..." sacaría al visitante de la vista). */
  irA(id: string): void {
    const destino = this.host.nativeElement.querySelector<HTMLElement>(`#${id}`);
    const sinAnimacion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    destino?.scrollIntoView({ behavior: sinAnimacion ? 'auto' : 'smooth', block: 'start' });
  }
}