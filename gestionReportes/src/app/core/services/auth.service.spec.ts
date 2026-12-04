import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { firstValueFrom } from 'rxjs';

import { AuthService } from './auth.service';
import { RolUsuario } from '../../models/reclamo.enums';
import { AgenteRegistrado } from '../../models/usuario.model';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule]
    });
    localStorage.removeItem('agentes_registrados');
    localStorage.removeItem('agentes_base_eliminados');
    service = TestBed.inject(AuthService);
  });

  afterEach(() => {
    service.logout();
    localStorage.removeItem('agentes_registrados');
    localStorage.removeItem('agentes_base_eliminados');
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('cuentas de agente', () => {
    it('crea una cuenta de agente que puede iniciar sesión y asignarse reclamos', async () => {
      await firstValueFrom(service.registrarAgente({
        nombre: 'Agente Nuevo',
        email: 'Nuevo@NYC.gov',
        password: '123456',
        idnyc: '300400501'
      }));

      const nueva = service.obtenerAgentesGestion().find(cuenta => cuenta.email === 'nuevo@nyc.gov');
      expect(nueva).toBeDefined();
      expect(nueva?.nombre).toBe('Agente Nuevo');
      expect(nueva?.activo).toBeTrue();
      expect(nueva?.esCuentaBase).toBeFalse();

      const usuario = await firstValueFrom(service.iniciarSesion({
        email: 'nuevo@nyc.gov',
        password: '123456'
      }));

      expect(usuario.rol).toBe(RolUsuario.AGENTE);
      expect(service.obtenerAgentes().some(agente => agente.nombre === 'Agente Nuevo')).toBeTrue();
    });

    it('no permite crear dos cuentas con el mismo correo', async () => {
      await expectAsync(firstValueFrom(service.registrarAgente({
        nombre: 'Otro Agente',
        email: 'agente@gmail.com',
        password: '123456',
        idnyc: '300400502'
      }))).toBeRejectedWithError('Ya existe una cuenta con ese correo.');
    });

    it('no permite iniciar sesión con una cuenta desactivada', async () => {
      const inactivo: AgenteRegistrado = {
        id: 99,
        nombre: 'Agente Inactivo',
        email: 'inactivo@nyc.gov',
        password: '123456',
        activo: false
      };
      localStorage.setItem('agentes_registrados', JSON.stringify([inactivo]));

      await expectAsync(firstValueFrom(service.iniciarSesion({
        email: 'inactivo@nyc.gov',
        password: '123456'
      }))).toBeRejectedWithError('Su cuenta está desactivada. Contacte al administrador.');
    });

    it('elimina las cuentas creadas y nunca la propia', async () => {
      await firstValueFrom(service.registrarAgente({
        nombre: 'Agente Temporal',
        email: 'temporal@nyc.gov',
        password: '123456',
        idnyc: '300400503'
      }));

      const nueva = service.obtenerAgentesGestion().find(cuenta => cuenta.email === 'temporal@nyc.gov');
      expect(nueva).toBeDefined();

      service.eliminarAgente(nueva!.id);
      expect(service.obtenerAgentesGestion().some(cuenta => cuenta.id === nueva!.id)).toBeFalse();

      await firstValueFrom(service.iniciarSesion({ email: 'admin@gmail.com', password: '123456' }));
      expect(() => service.eliminarAgente(2)).toThrowError('No puede eliminar su propia cuenta.');
    });

    it('permite eliminar la cuenta base del agente y libera su correo', async () => {
      const base = service.obtenerAgentesGestion().find(cuenta => cuenta.email === 'agente@gmail.com');
      expect(base?.esCuentaBase).toBeTrue();
      expect(base?.esAdministrador).toBeFalse();

      service.eliminarAgente(base!.id);

      expect(service.obtenerAgentesGestion().some(cuenta => cuenta.email === 'agente@gmail.com')).toBeFalse();
      expect(service.obtenerAgentes().some(agente => agente.id === base!.id)).toBeFalse();
      expect(service.obtenerCuentasPrueba().some(cuenta => cuenta.email === 'agente@gmail.com')).toBeFalse();

      await expectAsync(firstValueFrom(service.iniciarSesion({
        email: 'agente@gmail.com',
        password: '123456'
      }))).toBeRejectedWithError('Correo o contraseña incorrectos.');

      // El correo de la cuenta eliminada queda disponible para crear otra.
      await expectAsync(firstValueFrom(service.registrarAgente({
        nombre: 'Agente Nuevo',
        email: 'agente@gmail.com',
        password: '123456',
        idnyc: '100200303'
      }))).toBeResolved();
    });

    it('pide un IDNYC válido y que no esté usado por otra cuenta', async () => {
      const crear = (idnyc: string, email: string) => firstValueFrom(service.registrarAgente({
        nombre: 'Agente Nuevo', email, password: '123456', idnyc
      }));

      await expectAsync(crear('1234', 'a1@nyc.gov')).toBeRejectedWithError('El IDNYC debe tener 9 dígitos.');
      // IDNYC del ciudadano de prueba
      await expectAsync(crear('100 200 301', 'a2@nyc.gov')).toBeRejectedWithError('Ya existe una cuenta con ese IDNYC.');
      await crear('300 400 509', 'a3@nyc.gov');
      await expectAsync(crear('300400509', 'a4@nyc.gov')).toBeRejectedWithError('Ya existe una cuenta con ese IDNYC.');
    });

    it('no permite eliminar una cuenta de administrador', async () => {
      await firstValueFrom(service.iniciarSesion({ email: 'agente@gmail.com', password: '123456' }));
      expect(() => service.eliminarAgente(2)).toThrowError('Las cuentas de administrador no se pueden eliminar.');
    });
  });

  it('obtiene ciudadanos registrados por ID y aplica su perfil vigente', () => {
    const clave = 'usuarios_registrados';
    const perfil = 'user_profile_9001';
    const anterior = localStorage.getItem(clave);
    const anteriorPerfil = localStorage.getItem(perfil);
    try {
      localStorage.setItem(clave, JSON.stringify([{ id: 9001, nombre: 'Ana Soto', email: 'ana@example.com', password: 'secreto' }]));
      expect(service.obtenerUsuarioPorId(9001)?.nombre).toBe('Ana Soto');
      localStorage.setItem(perfil, JSON.stringify({ nombre: 'Ana Perez' }));
      expect(service.obtenerUsuarioPorId(9001)?.nombre).toBe('Ana Perez');
      expect(Object.prototype.hasOwnProperty.call(service.obtenerUsuarioPorId(9001), 'password')).toBeFalse();
      expect(service.obtenerUsuarioPorId(-1)).toBeNull();
    } finally {
      if (anterior === null) localStorage.removeItem(clave); else localStorage.setItem(clave, anterior);
      if (anteriorPerfil === null) localStorage.removeItem(perfil); else localStorage.setItem(perfil, anteriorPerfil);
    }
  });

  it('obtiene los administradores disponibles', () => {
    expect(service.obtenerAdministradores().map(u => u.id)).toEqual([2]);
  });
  describe('cuentas de prueba adicionales', () => {
    it('permiten iniciar sesión con su propio rol', async () => {
      const ciudadano = await firstValueFrom(service.iniciarSesion({ email: 'ciudadano2@gmail.com', password: '123456' }));
      expect(ciudadano.rol).toBe(RolUsuario.CIUDADANO);
      expect(ciudadano.nombre).toBe('Valentina Rojas');
      service.logout();

      const agente = await firstValueFrom(service.iniciarSesion({ email: 'agente2@gmail.com', password: '123456' }));
      expect(agente.rol).toBe(RolUsuario.AGENTE);
      expect(agente.nombre).toBe('Agente Gómez');
    });

    it('el segundo agente se puede asignar y ningún id se repite', () => {
      const agentes = service.obtenerAgentes();
      expect(agentes.some(a => a.nombre === 'Agente Gómez')).toBeTrue();
      const ids = agentes.map(a => a.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('los accesos rápidos del login distinguen las cuentas del mismo rol', () => {
      expect(service.obtenerCuentasPrueba().map(c => c.etiqueta ?? c.rol))
        .toEqual(['Ciudadano', 'Agente', 'Administrador', 'Ciudadano 2', 'Agente 2']);
    });

    it('sus correos no se pueden volver a registrar', async () => {
      await expectAsync(firstValueFrom(service.registrarCiudadano({
        nombre: 'Otra persona', email: 'ciudadano2@gmail.com', password: '123456',
        idnyc: '555666777'
      }))).toBeRejected();
    });
  });

  describe('registro con IDNYC', () => {
    const registrar = (idnyc: string, email = 'nuevo@example.com') =>
      firstValueFrom(service.registrarCiudadano({
        nombre: 'Persona Nueva', email, password: '123456', idnyc, telefono: ' +12125559999 '
      }));

    beforeEach(() => localStorage.removeItem('usuarios_registrados'));
    afterEach(() => localStorage.removeItem('usuarios_registrados'));

    it('guarda el IDNYC sin espacios y el teléfono', async () => {
      await registrar('987 654 321');
      const guardadas = JSON.parse(localStorage.getItem('usuarios_registrados') ?? '[]');
      expect(guardadas[0].idnyc).toBe('987654321');
      expect(guardadas[0].telefono).toBe('+12125559999');
    });

    it('rechaza un IDNYC inválido', async () => {
      await expectAsync(registrar('12345')).toBeRejectedWithError('El IDNYC debe tener 9 dígitos.');
    });

    it('no permite dos cuentas con el mismo IDNYC', async () => {
      await expectAsync(registrar('100200301')).toBeRejectedWithError('Ya existe una cuenta con ese IDNYC.');
      await registrar('987654321');
      await expectAsync(registrar('987654321', 'otro@example.com'))
        .toBeRejectedWithError('Ya existe una cuenta con ese IDNYC.');
    });
  });
});
