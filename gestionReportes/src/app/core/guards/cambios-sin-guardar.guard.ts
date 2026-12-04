import { Injectable } from '@angular/core';
import { CanDeactivate } from '@angular/router';
import { Observable } from 'rxjs';

// Lo implementa una pantalla con un formulario que no se quiere perder por error:
// devuelve true si se puede salir, o un Observable que responde cuando el usuario decide.
export interface ConCambiosSinGuardar {
  puedeSalir(): boolean | Observable<boolean>;
}

// Antes de salir de la pantalla le pregunta si puede hacerlo (por ejemplo, Crear reclamo
// muestra "¿Salir sin enviar el reclamo?" cuando hay datos escritos).
@Injectable({ providedIn: 'root' })
export class CambiosSinGuardarGuard implements CanDeactivate<ConCambiosSinGuardar> {
  canDeactivate(componente: ConCambiosSinGuardar): boolean | Observable<boolean> {
    return componente?.puedeSalir ? componente.puedeSalir() : true;
  }
}
