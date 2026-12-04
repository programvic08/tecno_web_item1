import { errorFechaNoFutura, fechaActualLocal } from '../../shared/utils/fechas';
import { SECTORES_NY } from '../../core/config/sectores-ny.config';
import { DireccionSugerencia } from '../../core/services/geocoding.service';
import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { NgForm } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ReclamoService } from '../../core/services/reclamo.service';
import { AuthService } from '../../core/services/auth.service';
import { CategoriaReclamo } from '../../models/reclamo.model';
import { RUTAS } from '../../core/config/navegacion.config';
import { obtenerPlantilla } from '../../core/config/plantillas-reclamo.config';
import { ConCambiosSinGuardar } from '../../core/guards/cambios-sin-guardar.guard';

@Component({
  selector: 'app-crear-reclamo',
  templateUrl: './crear-reclamo.component.html',
  styleUrls: ['./crear-reclamo.component.css']
})
export class CrearReclamoComponent implements OnInit, ConCambiosSinGuardar {
  paso: number = 1;
  readonly nombresPasos = ['El qué', 'Dónde', 'Revisión'];
  esPlantilla = false;
  categorias: CategoriaReclamo[] = [];
  subcategoriasDisponibles: string[] = [];

  categoria: string = '';
  subcategoria: string = '';
  descripcion: string = '';
  esRecurrente: boolean | null = null;

  direccion: string = '';
  fechaHoraObservada: string = '';
  ubicacionReferencia: string = '';
  sectorZona: string = '';
  readonly boroughs = SECTORES_NY;

  completarSectorDesdeDireccion(direccion: DireccionSugerencia): void {
    if (direccion.sectorZona && this.boroughs.includes(direccion.sectorZona)) {
      this.sectorZona = direccion.sectorZona;
    }
  }

  get boroughValido(): boolean {
    return this.boroughs.includes(this.sectorZona);
  }

  // Fecha observada: solo se permiten fechas pasadas o el momento actual
  fechaMaxima: string = '';
  errorFecha: string = '';

  // Evidencia adjunta: solo imágenes (PNG, JPG, WEBP, GIF, etc.)
  readonly tamanoMaximoMB = 5;

  evidenciaNombre: string = '';
  evidenciaTipo: string = '';
  evidenciaDataUrl: string = '';
  errorArchivo: string = '';
  leyendoEvidencia = false;
  private lectorEvidencia: FileReader | null = null;

  enviado: boolean = false;
  // Folio del reclamo recién creado: se muestra en la confirmación antes de redirigir
  folioCreado: string = '';
  // Tiempo para leer (o copiar) el folio antes de ir al historial
  readonly msRedireccion = 4000;

  // Aviso al salir con datos sin enviar (ver CambiosSinGuardarGuard)
  @ViewChild('dialogoSalida') dialogoSalida?: ElementRef<HTMLDialogElement>;
  private respuestaSalida?: Subject<boolean>;
  // Datos del formulario al abrir la pantalla (incluye lo que precarga una plantilla)
  private datosIniciales = '';

  constructor(
    private reclamoService: ReclamoService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.categorias = this.reclamoService.getCategorias();
    this.actualizarFechaMaxima();
    this.fechaHoraObservada = this.fechaMaxima;
    this.precargarDesdeEnlace();
    this.datosIniciales = this.datosFormulario();
  }

  // ¿El ciudadano escribió o eligió algo que todavía no envió?
  get tieneCambiosSinEnviar(): boolean {
    return !this.enviado && this.datosFormulario() !== this.datosIniciales;
  }

  private datosFormulario(): string {
    return JSON.stringify([
      this.categoria, this.subcategoria, this.descripcion, this.esRecurrente,
      this.direccion, this.sectorZona, this.ubicacionReferencia, this.evidenciaNombre
    ]);
  }

  // Lo consulta el guard al navegar a otra pantalla dentro de la app
  puedeSalir(): boolean | Observable<boolean> {
    const dialogo = this.dialogoSalida?.nativeElement;
    // Si cerró sesión desde el menú, la salida ya fue decidida: no se pregunta.
    const conSesion = !!this.authService.obtenerUsuarioActual();
    if (!this.tieneCambiosSinEnviar || !dialogo || !conSesion) return true;
    this.respuestaSalida?.complete();
    const respuesta = new Subject<boolean>();
    this.respuestaSalida = respuesta;
    dialogo.showModal();
    return respuesta.asObservable();
  }

  // Botones del diálogo (cerrarlo con Escape cuenta como "Seguir editando")
  responderSalida(salir: boolean): void {
    const respuesta = this.respuestaSalida;
    if (!respuesta) return;
    this.respuestaSalida = undefined;
    const dialogo = this.dialogoSalida?.nativeElement;
    if (dialogo?.open) dialogo.close();
    respuesta.next(salir);
    respuesta.complete();
  }

  // Al recargar o cerrar la pestaña el navegador muestra su propio aviso
  @HostListener('window:beforeunload', ['$event'])
  avisarAntesDeCerrar(evento: BeforeUnloadEvent): void {
    if (this.tieneCambiosSinEnviar) {
      evento.preventDefault();
      evento.returnValue = '';
    }
  }

  // Desde el indicador de pasos o el botón "Editar" de la revisión se vuelve a un paso anterior
  puedeIrAPaso(numero: number): boolean {
    return !this.esPlantilla && !this.enviado && numero < this.paso;
  }

  irAPaso(numero: number): void {
    if (this.puedeIrAPaso(numero)) {
      this.paso = numero;
    }
  }

  private actualizarFechaMaxima(): void {
    this.fechaMaxima = fechaActualLocal();
  }

  validarFecha(): boolean {
    this.actualizarFechaMaxima();
    this.errorFecha = errorFechaNoFutura(this.fechaHoraObservada);
    return !this.errorFecha;
  }

  // Las plantillas abren Revisión; los enlaces anteriores conservan la precarga normal.
  private precargarDesdeEnlace(): void {
    const parametros = this.route.snapshot.queryParamMap;
    const plantillaId = parametros.get('plantilla');
    const plantilla = plantillaId ? obtenerPlantilla(plantillaId) : undefined;
    if (plantilla) {
      this.categoria = plantilla.categoria;
      this.cambiarCategoria();
      this.subcategoria = plantilla.subcategoria;
      this.descripcion = plantilla.descripcion;
      this.esRecurrente = plantilla.esRecurrente;
      this.esPlantilla = true;
      this.paso = 3;
      return;
    }
    const categoria = parametros.get('categoria');
    if (!categoria || !this.categorias.some(c => c.nombre === categoria)) {
      return;
    }
    this.categoria = categoria;
    this.cambiarCategoria();

    const subcategoria = parametros.get('subcategoria');
    if (subcategoria && this.subcategoriasDisponibles.includes(subcategoria)) {
      this.subcategoria = subcategoria;
    }
  }

  cambiarCategoria(): void {
    const catEncontrada = this.categorias.find(c => c.nombre === this.categoria);
    this.subcategoriasDisponibles = catEncontrada ? catEncontrada.subcategorias : [];
    this.subcategoria = '';
  }

  onArchivoSeleccionado(event: Event): void {
    const input = (event.target ?? event.currentTarget) as HTMLInputElement;
    const archivo = input.files?.[0];
    this.errorArchivo = '';
    this.limpiarEvidencia();

    if (!archivo) {
      this.limpiarEvidencia();
      return;
    }

    if (!archivo.type.startsWith('image/')) {
      this.errorArchivo = 'Formato no permitido. Solo se aceptan imágenes (PNG, JPG, WEBP, etc.).';
      this.limpiarEvidencia();
      input.value = '';
      return;
    }

    if (archivo.size > this.tamanoMaximoMB * 1024 * 1024) {
      this.errorArchivo = `El archivo supera el máximo de ${this.tamanoMaximoMB} MB.`;
      this.limpiarEvidencia();
      input.value = '';
      return;
    }

    const lector = new FileReader();
    this.lectorEvidencia = lector;
    this.leyendoEvidencia = true;
    lector.onload = () => {
      if (this.lectorEvidencia !== lector) return;
      this.leyendoEvidencia = false;
      this.lectorEvidencia = null;
      this.evidenciaNombre = archivo.name;
      this.evidenciaTipo = archivo.type;
      this.evidenciaDataUrl = lector.result as string;
    };
    lector.onerror = () => {
      if (this.lectorEvidencia !== lector) return;
      this.errorArchivo = 'No se pudo leer el archivo. Inténtelo nuevamente.';
      this.limpiarEvidencia();
      input.value = '';
    };
    lector.readAsDataURL(archivo);
  }

  quitarEvidencia(input: HTMLInputElement): void {
    input.value = '';
    this.errorArchivo = '';
    this.limpiarEvidencia();
  }

  private limpiarEvidencia(): void {
    if (this.lectorEvidencia) {
      this.lectorEvidencia.abort();
      this.lectorEvidencia = null;
    }
    this.leyendoEvidencia = false;
    this.evidenciaNombre = '';
    this.evidenciaTipo = '';
    this.evidenciaDataUrl = '';
  }

  // "Siguiente" siempre se puede presionar: si falta algo, se marcan los campos
  // para que aparezcan los bordes rojos y los mensajes de cada uno.
  intentarContinuar(formulario: NgForm): void {
    if (formulario.invalid) {
      formulario.control.markAllAsTouched();
      return;
    }
    this.continuar(true);
  }

  continuar(esValido: boolean): void {
    if (!esValido) return;
    if (this.paso === 2 && (!this.validarFecha() || !this.boroughValido)) return;
    this.paso++;
  }

  volver(): void {
    if (!this.esPlantilla && this.paso > 1) {
      this.paso--;
    }
  }

  get formularioValido(): boolean {
    return !!(this.categoria && this.subcategoria && this.descripcion && this.boroughValido &&
      (this.esPlantilla ? this.direccion.trim() : this.direccion));
  }

  enviarReclamo(): void {
    if (!this.formularioValido || !this.validarFecha() || this.leyendoEvidencia || this.enviado) return;

    this.reclamoService.crearReclamo({
      categoria: this.categoria,
      subcategoria: this.subcategoria,
      descripcion: this.descripcion,
      esRecurrente: this.esRecurrente ?? false,
      direccion: this.direccion,
      fechaHoraObservada: this.fechaHoraObservada,
      ubicacion: this.direccion + (this.ubicacionReferencia ? ` (${this.ubicacionReferencia})` : ''),
      sectorZona: this.sectorZona,
      evidenciaNombre: this.evidenciaNombre,
      evidenciaTipo: this.evidenciaTipo,
      evidenciaDataUrl: this.evidenciaDataUrl,
      usuarioId: this.authService.obtenerUsuarioActual()?.id
    }).subscribe(reclamo => {
      this.enviado = true;
      this.folioCreado = reclamo.folio;
      setTimeout(() => {
        this.router.navigate([RUTAS.historial]);
      }, this.msRedireccion);
    });
  }
}
