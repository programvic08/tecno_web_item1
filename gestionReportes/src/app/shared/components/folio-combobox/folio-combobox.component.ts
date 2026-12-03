import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Reclamo } from '../../../models/reclamo.model';

let contador = 0;

function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();
}

// Buscador de folio tipo combobox: al hacer click se despliega la lista de reclamos que
// recibe (el padre decide cuáles: los del ciudadano, los asignados al agente o todos para
// el administrador) y lo que se escribe la filtra por folio, categoría, subcategoría,
// ubicación o sector. También se puede escribir un folio y presionar Enter.
// Teclado: flechas para moverse, Enter para elegir (o buscar lo escrito), Escape para cerrar.
@Component({
  selector: 'app-folio-combobox',
  templateUrl: './folio-combobox.component.html',
  styleUrls: ['./folio-combobox.component.css']
})
export class FolioComboboxComponent {
  @Input() reclamos: Reclamo[] = [];
  // Texto del campo (se usa con [(texto)])
  @Input() texto = '';
  @Output() textoChange = new EventEmitter<string>();
  // Se eligió un reclamo de la lista
  @Output() elegido = new EventEmitter<Reclamo>();
  // Enter con un texto que no corresponde a ninguna opción: el padre busca lo escrito
  @Output() buscar = new EventEmitter<void>();

  @Input() inputId = 'folio-combobox-' + (++contador);
  @Input() placeholder = 'Ej: REC-2026-001';
  @Input() etiquetaLista = 'Reclamos';
  @Input() textoSinReclamos = 'No hay reclamos disponibles.';

  abierta = false;
  indiceActivo = 0;
  // Al abrir se muestran todos; la lista se filtra recién cuando se escribe.
  private filtrando = false;

  get opciones(): Reclamo[] {
    const consulta = normalizar(this.texto);
    if (!this.filtrando || !consulta) return this.reclamos;
    return this.reclamos.filter(r =>
      normalizar(`${r.folio} ${r.id} ${r.categoria} ${r.subcategoria} ${r.ubicacion} ${r.sectorZona ?? ''}`).includes(consulta)
    );
  }

  get idLista(): string {
    return this.inputId + '-lista';
  }

  idOpcion(indice: number): string {
    return `${this.inputId}-opcion-${indice}`;
  }

  abrir(): void {
    if (this.abierta) return;
    this.abierta = true;
    this.filtrando = false;
    const posicion = this.reclamos.findIndex(r => r.folio === this.texto.trim());
    this.indiceActivo = posicion >= 0 ? posicion : 0;
  }

  cerrar(): void {
    this.abierta = false;
    this.filtrando = false;
  }

  escribir(evento: Event): void {
    this.texto = (evento.target as HTMLInputElement).value;
    this.textoChange.emit(this.texto);
    this.filtrando = true;
    this.indiceActivo = 0;
    this.abierta = true;
  }

  elegir(reclamo: Reclamo): void {
    this.texto = reclamo.folio;
    this.textoChange.emit(this.texto);
    this.cerrar();
    this.elegido.emit(reclamo);
  }

  teclear(evento: KeyboardEvent): void {
    const cantidad = this.opciones.length;
    switch (evento.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        evento.preventDefault();
        if (!this.abierta) {
          this.abrir();
          return;
        }
        if (cantidad === 0) return;
        this.indiceActivo = evento.key === 'ArrowDown'
          ? Math.min(cantidad - 1, this.indiceActivo + 1)
          : Math.max(0, this.indiceActivo - 1);
        document.getElementById(this.idOpcion(this.indiceActivo))?.scrollIntoView({ block: 'nearest' });
        break;
      case 'Enter': {
        evento.preventDefault();
        const opcion = this.abierta ? this.opciones[this.indiceActivo] : undefined;
        if (opcion) {
          this.elegir(opcion);
        } else {
          this.cerrar();
          this.buscar.emit();
        }
        break;
      }
      case 'Escape':
        if (this.abierta) {
          evento.preventDefault();
          this.cerrar();
        }
        break;
      case 'Tab':
        this.cerrar();
        break;
    }
  }
}
