import { DiapositivaHome } from '../../models/diapositiva-home.model';
import { RUTAS } from './navegacion.config';

export const DIAPOSITIVAS_HOME: DiapositivaHome[] = [
  {
    id: 'crear-reclamo',
    etiqueta: 'Atención ciudadana',
    titulo: '¿Necesita reportar un problema?',
    descripcion:
      'Informe problemas relacionados con aseo, alumbrado, infraestructura urbana, ruidos u otras situaciones de su sector.',
    boton: 'Crear reclamo',
    ruta: RUTAS.crear,
    tema: 1
  },
  {
    id: 'consultar-estado',
    etiqueta: 'Seguimiento',
    titulo: '¿Ya realizó un reclamo?',
    descripcion:
      'Consulte el estado actual de sus solicitudes y revise cómo avanza su gestión.',
    boton: 'Consultar estado',
    ruta: RUTAS.estado,
    tema: 2
  },
  {
    id: 'historial',
    etiqueta: 'Sus solicitudes',
    titulo: 'Revise sus reclamos anteriores',
    descripcion:
      'Consulte el historial de reclamos que ha registrado y acceda a su información.',
    boton: 'Ver historial',
    ruta: RUTAS.historial,
    tema: 3
  },
  {
    id: 'reportes-frecuentes',
    etiqueta: 'Guía de reclamos',
    titulo: '¿Quiere conocer los tipos de reclamos?',
    descripcion:
      'Consulte qué significa cada tipo de reclamo y qué información necesita para reportarlo.',
    boton: 'Conocer los reclamos',
    urlPdf: 'assets/docs/guia-tipos-reclamos.pdf',
    tema: 4
  }
];