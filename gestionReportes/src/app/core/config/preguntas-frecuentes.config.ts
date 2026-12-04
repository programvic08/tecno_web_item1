import { PreguntaFrecuente } from '../../models/pregunta-frecuente.model';

export const PREGUNTAS_FRECUENTES: PreguntaFrecuente[] = [
  {
    pregunta: '¿Qué tipos de problemas puedo reportar?',
    respuesta:
      'Puede registrar problemas de cuatro categorías: ' +
      'Aseo y Ornato, que incluye microbasurales, necesidades de corte de césped y escombros; ' +
      'Alumbrado Público, para luminarias apagadas, postes dañados y focos que parpadean; ' +
      'Infraestructura Urbana, para baches, veredas rotas y señalética caída; ' +
      'y Seguridad y Ruidos, para ruidos molestos, vehículos aparentemente abandonados y situaciones de inseguridad. ' +
      'Al crear su reclamo, seleccione la categoría y el tipo que mejor describan el problema. ' +
      'Indique la ubicación con precisión y explique qué sucede, desde cuándo lo observa y si se repite. ' +
      'También puede consultar la guía “Conocer los reclamos” disponible en el carrusel de inicio. ' +
      'Si existe peligro inmediato, utilice los canales de emergencia de su localidad; este formulario no reemplaza una atención urgente.'
  },
  {
    pregunta: '¿Qué significan los estados de mi reclamo?',
    estados: [
      {
        nombre: 'Recibido',
        descripcion:
          'Su reclamo fue registrado en el sistema y está pendiente de revisión. ' +
          'En esta etapa se recibió la información que usted envió, pero todavía no significa que hayan comenzado los trabajos para resolver el problema.'
      },
      {
        nombre: 'En revisión',
        descripcion:
          'Su reclamo se encuentra en una etapa de evaluación. ' +
          'Se revisan los antecedentes, la ubicación y el tipo de problema para determinar cómo debe gestionarse. ' +
          'Este estado todavía no indica que el problema esté resuelto.'
      },
      {
        nombre: 'En proceso',
        descripcion:
          'La gestión de su reclamo está en curso. ' +
          'El área correspondiente está realizando las acciones necesarias para atender la situación reportada. ' +
          'El tiempo que permanezca en este estado puede variar según la complejidad del problema y los recursos necesarios para resolverlo.'
      },
      {
        nombre: 'Resuelto',
        descripcion:
          'Se registró una solución para el problema reportado. ' +
          'Puede revisar el detalle del reclamo y las observaciones disponibles para conocer qué atención se realizó. ' +
          'Este estado informa que se registró la resolución, mientras que “Cerrado” indica que la gestión del caso ha finalizado.'
      },
      {
        nombre: 'Rechazado',
        descripcion:
          'Tras la evaluación, se determinó que el reclamo no continuará su gestión. ' +
          'Revise las observaciones disponibles en el detalle del caso para conocer el motivo registrado. ' +
          'El rechazo no significa que el problema haya sido solucionado.'
      },
      {
        nombre: 'Cerrado',
        descripcion:
          'La gestión del reclamo se ha dado por finalizada. ' +
          'Puede consultar su información en el historial para revisar el estado final y las observaciones disponibles. ' +
          'Para conocer el resultado concreto de la atención, revise el detalle del caso.'
      }
    ]
  },
  {
    pregunta: '¿Puedo agregar una imagen como evidencia?',
    respuesta:
      'Sí. Al crear un reclamo puede adjuntar una imagen que ayude a comprender el problema. ' +
      'En el formulario, busque el campo para adjuntar evidencia y seleccione el archivo desde su dispositivo. ' +
      'Procure que la fotografía sea clara, tenga buena iluminación y muestre tanto el daño como alguna referencia del lugar. ' +
      'Por ejemplo, puede mostrar la luminaria afectada, la acumulación de basura o el tramo de vereda deteriorado. ' +
      'La imagen complementa su descripción, por lo que también debe explicar qué ocurre e indicar la ubicación. ' +
      'Solo se aceptan imágenes (por ejemplo PNG o JPG), con el tamaño máximo que indique el formulario; evite mostrar datos personales innecesarios y tome las fotografías desde un lugar seguro.'
  },
  {
    pregunta: '¿Cómo puedo conocer el estado de mi reclamo?',
    respuesta:
      'Ingrese con la cuenta de ciudadano que utilizó para registrar el reclamo. ' +
      'Desde la página de inicio, seleccione “Consultar estado”, o acceda a su historial para buscar una solicitud anterior. ' +
      'Identifique el reclamo por su folio, fecha o descripción y revise la información disponible. ' +
      'Allí podrá conocer su estado actual y consultar las observaciones que se hayan registrado. ' +
      'Conserve el folio de su solicitud para identificarla con mayor facilidad y revise su seguimiento cuando necesite conocer avances.'
  },
  {
    pregunta: '¿Cuánto tarda en ser respondido un reclamo?',
    respuesta:
      'No existe un único tiempo de atención para todos los reclamos. ' +
      'El plazo puede variar según el tipo de problema, su prioridad, la complejidad de la solución y los recursos necesarios para atenderlo. ' +
      'Recibir una respuesta o ver un cambio de estado no significa necesariamente que el problema ya esté solucionado: primero puede requerir evaluación y luego acciones para resolverlo. ' +
      'Puede revisar el estado y las observaciones disponibles en “Consultar estado” o en su historial. ' +
      'Si se informa un plazo específico para su caso, úselo como referencia para su seguimiento.'
  }
];