# <img src="https://api.iconify.design/lucide/landmark.svg?color=%23008ccb" width="32" height="32" alt=""> NYC · Atención Ciudadana — Gestión de Reclamos

Aplicación web para la **gestión de reclamos municipales** de la ciudad de Nueva York. Los ciudadanos reportan problemas urbanos (basura, alumbrado, infraestructura, ruidos) y siguen su avance. Los agentes municipales y el administrador los gestionan, priorizan y analizan con reportes estadísticos.

> [!NOTE]
> **Estado actual:** el proyecto funciona con **datos simulados (mock)**. No hay backend: los reclamos viven en memoria (se reinician al recargar la página) y las cuentas, perfiles y notificaciones se guardan en el `localStorage` del navegador.

![Angular](https://img.shields.io/badge/Angular-15.2-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-4.9-3178C6?logo=typescript&logoColor=white)
![RxJS](https://img.shields.io/badge/RxJS-7.8-B7178C?logo=reactivex&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-4-FF6384?logo=chartdotjs&logoColor=white)

---

<a id="contenido"></a>

## <img src="https://api.iconify.design/lucide/list.svg?color=%23008ccb" width="20" height="20" alt=""> Tabla de contenidos

- [Funcionalidades](#funcionalidades)
- [Tecnologías](#tecnologias)
- [Requisitos previos](#requisitos)
- [Instalación y ejecución](#instalacion)
- [Cuentas de prueba](#cuentas)
- [Rutas de la aplicación](#rutas)
- [Arquitectura y estructura](#arquitectura)
- [Autenticación y datos guardados](#autenticacion)
- [Modelo de datos](#modelo)
- [Prioridad automática](#prioridad)
- [Design system](#design-system)
- [Flujo de trabajo con Git](#git)
- [Scripts disponibles](#scripts)
- [Próximos pasos](#proximos-pasos)
- [Equipo](#equipo)

---

<a id="funcionalidades"></a>

## <img src="https://api.iconify.design/lucide/layout-grid.svg?color=%23008ccb" width="20" height="20" alt=""> Funcionalidades

### <img src="https://api.iconify.design/lucide/user.svg?color=%23008ccb" width="18" height="18" alt=""> Ciudadano
- **Crear cuenta** con nombre completo, **IDNYC**, correo, teléfono (opcional) y contraseña.
- **Crear reclamo** con un formulario por pasos: categoría, subcategoría, descripción, si es recurrente, dirección (con autocompletado), fecha y hora observada, sector, referencia y evidencia adjunta. Los pasos completados se pueden volver a abrir, y si sale con cambios sin guardar la app le avisa antes de perderlos.
- **Historial** de reclamos con filtro por estado. Al hacer clic en una fila se abre el reclamo.
- **Estado del reclamo:** un combobox permite elegir uno de sus reclamos o escribir el folio, y una línea de tiempo muestra el avance.
- **Inicio** con un resumen de "Mis reclamos" y acceso directo al último reclamo.

### <img src="https://api.iconify.design/lucide/briefcase.svg?color=%23008ccb" width="18" height="18" alt=""> Agente municipal
- **Bandeja de reclamos** con filtros por estado, categoría, prioridad y ubicación, y paginación de 10 en 10.
- **Gestionar reclamo:** cambiar estado y prioridad, agregar observaciones, resolver (con un resumen) o rechazar. El combobox de folio solo muestra los reclamos asignados al agente.
- **Detalle del reclamo** con su información, la evidencia adjunta y la bitácora de avances.
- **Reportes** de sus reclamos asignados: totales, tiempo promedio de resolución, gráficos por estado y por categoría, y filtros de fecha que también ajustan el gráfico.
- **Inicio** con un resumen de la bandeja por estado. Cada tarjeta abre la bandeja ya filtrada.

### <img src="https://api.iconify.design/lucide/shield-check.svg?color=%23008ccb" width="18" height="18" alt=""> Administrador
- Todo lo del agente, pero **sobre todos los reclamos**.
- **Asignar y reasignar** reclamos a los agentes.
- **Moderación:** denunciar y eliminar reclamos con contenido inapropiado (lenguaje grosero, desinformación, discurso de odio).
- **Gestión de agentes:** crear cuentas de agente (nombre, IDNYC, correo y contraseña temporal) y eliminarlas. Los reclamos del agente eliminado quedan sin asignar.

### <img src="https://api.iconify.design/lucide/lock.svg?color=%23008ccb" width="18" height="18" alt=""> General
- Inicio de sesión con validación y accesos rápidos a las cuentas de prueba.
- Recuperación de contraseña.
- Redirección automática según el rol y rutas protegidas.
- Sesión con **expiración automática** y aviso en el login.
- **Perfil** editable (nombre, teléfono y dirección). El correo y el IDNYC no se pueden editar.
- **Notificaciones** en la barra de navegación.
- Textos en **tono usted** en toda la aplicación.

---

<a id="tecnologias"></a>

## <img src="https://api.iconify.design/lucide/layers.svg?color=%23008ccb" width="20" height="20" alt=""> Tecnologías

| Tecnología | Uso |
|---|---|
| [Angular 15](https://angular.io/) | Framework principal (arquitectura con `NgModule`) |
| TypeScript 4.9 | Lenguaje |
| RxJS 7.8 | Estado reactivo (`BehaviorSubject`) y flujos asíncronos |
| Angular Router | Navegación y guards (`AuthGuard`, `RoleGuard`, `GuestGuard`, `CambiosSinGuardarGuard`) |
| Angular Forms | Formularios *template-driven* con validaciones |
| [Chart.js 4](https://www.chartjs.org/) | Gráficos de los reportes |
| [Photon (Komoot)](https://photon.komoot.io/) | Autocompletado de direcciones al crear un reclamo |
| Jasmine + Karma | Pruebas unitarias |

---

<a id="requisitos"></a>

## <img src="https://api.iconify.design/lucide/circle-check.svg?color=%23008ccb" width="20" height="20" alt=""> Requisitos previos

- [Node.js](https://nodejs.org/) **16.14+ o 18.x** (compatible con Angular 15)
- npm (incluido con Node.js)
- Angular CLI 15 (opcional, para usar el comando `ng` directamente):

```bash
npm install -g @angular/cli@15
```

---

<a id="instalacion"></a>

## <img src="https://api.iconify.design/lucide/terminal.svg?color=%23008ccb" width="20" height="20" alt=""> Instalación y ejecución

```bash
# 1. Clonar el repositorio 
git clone https://github.com/programvic08/tecno_web_item1.git
cd tecno_web_item1

# 2. Instalar dependencias
cd gestionReportes
npm install

# 3. Levantar el servidor de desarrollo
npm start
```

Luego abra **http://localhost:4200/** en el navegador. La app se recarga sola al modificar el código.

---

<a id="cuentas"></a>

## <img src="https://api.iconify.design/lucide/key-round.svg?color=%23008ccb" width="20" height="20" alt=""> Cuentas de prueba

Todas usan la contraseña **`123456`** y también aparecen como botones en la pantalla de login.

| Rol | Nombre | Correo | IDNYC |
|---|---|---|---|
| Ciudadano | Ciudadano de Prueba | `ciudadano@gmail.com` | 100 200 301 |
| Ciudadano | Valentina Rojas | `ciudadano2@gmail.com` | 100 200 304 |
| Agente | Agente Pérez | `agente@gmail.com` | 100 200 303 |
| Agente | Agente Gómez | `agente2@gmail.com` | 100 200 305 |
| Administrador | Agente Municipal de Prueba | `admin@gmail.com` | 100 200 302 |

> [!TIP]
> Las cuentas creadas desde **Crear cuenta** o desde **Gestión de agentes** se guardan en el `localStorage`. Para empezar de cero, borre los datos del sitio en el navegador.

---

<a id="rutas"></a>

## <img src="https://api.iconify.design/lucide/route.svg?color=%23008ccb" width="20" height="20" alt=""> Rutas de la aplicación

| Ruta | Pantalla | Acceso |
|---|---|---|
| `/login` | Inicio de sesión | Público (sin sesión) |
| `/registro` | Crear cuenta de ciudadano | Público (sin sesión) |
| `/recuperar-contrasena` | Recuperar contraseña | Público |
| `/user-home` | Inicio del ciudadano | Ciudadano |
| `/crear-reclamo` | Crear un reclamo | Ciudadano |
| `/historial` | Historial de reclamos | Ciudadano |
| `/estado-reclamo` | Estado y línea de tiempo (`?folio=REC-2026-101`) | Ciudadano |
| `/admin-home` | Inicio del personal | Agente y Administrador |
| `/bandeja-reclamos` | Bandeja con filtros | Agente y Administrador |
| `/detalle-reclamo` | Reclamo completo con bitácora | Agente y Administrador |
| `/modificar-reclamo` | Gestionar un reclamo (`?folio=...`) | Agente y Administrador |
| `/reporte-reclamos` | Reportes estadísticos | Agente y Administrador |
| `/gestion-agentes` | Cuentas de agentes | Administrador |
| `/perfil` | Perfil del usuario | Cualquier usuario con sesión |

Las rutas están centralizadas en `RUTAS` (`core/config/navegacion.config.ts`). Cualquier ruta inexistente redirige a `/login`.

---

<a id="arquitectura"></a>

## <img src="https://api.iconify.design/lucide/folder-tree.svg?color=%23008ccb" width="20" height="20" alt=""> Arquitectura y estructura

```
gestionReportes/
├── ESTILOS.md               # Reglas del design system y de los estilos
└── src/
    ├── styles.css           # Estilos centralizados (tokens y estilos por pantalla)
    └── app/
        ├── core/
        │   ├── config/      # Rutas, menús, prioridad, plantillas, FAQ, datos demo
        │   ├── guards/      # Auth, Role, Guest y CambiosSinGuardar
        │   └── services/    # AuthService, ReclamoService, NotificacionService, GeocodingService
        ├── models/          # Interfaces y enums (Reclamo, Usuario, estados, roles...)
        ├── pages/           # Una carpeta por pantalla
        │   ├── login/              ├── adminhome/
        │   ├── register/           ├── bandeja-reclamos/
        │   ├── recuperar-contrasena/ ├── detalle-reclamo/
        │   ├── userhome/           ├── modificar-reclamo/
        │   ├── crear-reclamo/      ├── reporte-reclamos/
        │   ├── historial/          ├── gestion-agentes/
        │   ├── estado-reclamo/     └── perfil/
        ├── shared/
        │   ├── components/  # navbar, footer, subnav, status-badge, prioridad-badge,
        │   │                # folio-combobox, agente-combobox, direccion-autocomplete,
        │   │                # faq, como-hago-para, reportes-carousel
        │   ├── pipes/       # fechaCorta (DD-MM-AAAA)
        │   └── utils/       # fechas, prioridad, seguimiento, documentos (IDNYC)
        ├── app-routing.module.ts
        └── app.module.ts
```

**Decisiones de diseño**

- **Los servicios son la única fuente de datos:** los componentes solo usan `AuthService` y `ReclamoService`. Cuando exista un backend, solo habrá que cambiar estos servicios.
- **Estado reactivo:** los reclamos y la sesión se exponen como `Observable` (`reclamosVisibles$`, `usuario$`, `rol$`) y las vistas se actualizan solas.
- **Visibilidad por rol:** el agente solo ve y gestiona sus reclamos asignados; el administrador ve todos.
- **Rutas protegidas por rol** con `AuthGuard` + `RoleGuard`. Si alguien entra a una ruta que no le corresponde, se le redirige a su propio inicio.
- **Enums tipados** para estados, prioridades, roles y motivos de denuncia, en vez de strings sueltos.
- **Configuración en tablas:** las rutas, los menús, las reglas de prioridad y las preguntas frecuentes están en `core/config`, así que se ajustan sin tocar los componentes.

---

<a id="autenticacion"></a>

## <img src="https://api.iconify.design/lucide/shield.svg?color=%23008ccb" width="20" height="20" alt=""> Autenticación y datos guardados

- Al iniciar sesión se genera un **token JWT simulado** (`auth_token`), guardado en `sessionStorage`. Se borra al cerrar la pestaña.
- La sesión **expira a los 20 minutos** (`duracionSesionSeg` en `auth.service.ts`). Al vencer, se cierra la sesión y se muestra un aviso en el login.
- Un token manipulado o mal formado se considera sesión inválida.

| Clave de `localStorage` | Contenido |
|---|---|
| `usuarios_registrados` | Cuentas de ciudadano creadas desde el registro |
| `agentes_registrados` | Cuentas de agente creadas por el administrador |
| `agentes_base_eliminados` | Cuentas de prueba de agente que el administrador eliminó |
| `user_profile_<id>` | Cambios de perfil de cada cuenta |
| `notificaciones_mock` | Notificaciones |

**Validaciones de las cuentas**

- **IDNYC:** 9 dígitos, con o sin espacios (`123 456 789`). Se guarda solo con dígitos, no se aceptan todos ceros y no puede repetirse entre cuentas. La ciudad no publica el formato oficial del número, así que esta regla es una convención del proyecto, definida en `shared/utils/documentos.ts`.
- **Correo:** formato válido y único.
- **Teléfono (opcional):** de 8 a 12 dígitos; puede empezar con `+`.
- **Contraseña:** mínimo 6 caracteres, y las dos deben coincidir.

> [!WARNING]
> Esta autenticación es **solo una simulación para desarrollo**: la firma del token no es real y las credenciales de prueba están en el código. No debe usarse en producción.

---

<a id="modelo"></a>

## <img src="https://api.iconify.design/lucide/database.svg?color=%23008ccb" width="20" height="20" alt=""> Modelo de datos

**Estados del reclamo:** `Recibido` → `En revisión` → `En proceso` → `Resuelto` / `Rechazado` → `Cerrado`

**Prioridades:** `Baja`, `Media`, `Alta`, `Urgente`

**Roles:** `Ciudadano`, `Agente`, `Administrador`

**Sectores:** Manhattan, Brooklyn, Queens, The Bronx y Staten Island

**Categorías disponibles**

| Categoría | Subcategorías |
|---|---|
| Aseo y Ornato | Microbasural, Corte de césped, Escombros |
| Alumbrado Público | Luminaria apagada, Poste dañado, Foco parpadeando |
| Infraestructura Urbana | Bache / Evento, Vereda rota, Señalética caída |
| Seguridad y Ruidos | Ruido molesto, Vehículo abandonado, Inseguridad |

Los folios tienen el formato `REC-2026-XXX`. Las fechas se muestran como `DD-MM-AAAA`.

---

<a id="prioridad"></a>

## <img src="https://api.iconify.design/lucide/gauge.svg?color=%23008ccb" width="20" height="20" alt=""> Prioridad automática

Cada reclamo recibe una prioridad calculada con un puntaje:

```
puntaje = categoría + subcategoría + sector + vía principal + recurrencia + envejecimiento
```

| Puntaje | Prioridad |
|---|---|
| 0 – 29 | Baja |
| 30 – 54 | Media |
| 55 – 79 | Alta |
| 80 o más | Urgente |

El **envejecimiento** suma puntos por cada día que el reclamo sigue abierto, hasta un tope. Así, los reclamos antiguos suben de prioridad solos. Todos los valores están en `core/config/prioridad.config.ts`; para ajustar el criterio basta con cambiar un número ahí.

---

<a id="design-system"></a>

## <img src="https://api.iconify.design/lucide/palette.svg?color=%23008ccb" width="20" height="20" alt=""> Design system

Todo el equipo usa el mismo design system. Las reglas están en [`gestionReportes/ESTILOS.md`](gestionReportes/ESTILOS.md):

- Estilos **centralizados en `src/styles.css`**, con selectores acotados por componente (`app-x > :where(.container)`).
- Tokens en `:root`: colores (`--nyc-red`, `--accent-blue`, `--primary-blue`, colores de estado), tipografías (`--font-heading` Georgia para títulos y `--font-body` para el texto) y medidas de campos.
- Los títulos de las páginas llevan la línea roja superior característica (`--nyc-red`). La única excepción es la línea del enlace activo del navbar, que usa `--accent-blue`.

---

<a id="git"></a>

## <img src="https://api.iconify.design/lucide/git-branch.svg?color=%23008ccb" width="20" height="20" alt=""> Flujo de trabajo con Git

- `main`: versión estable.
- `develop`: integración del trabajo del equipo.
- Ramas de trabajo creadas desde `develop`, con el prefijo según el tipo de cambio:

| Prefijo | Uso | Ejemplo |
|---|---|---|
| `feature/` | Funcionalidad nueva | `feature/mejoras-ux-registro-idnyc` |
| `fix/` | Corrección de un error | `fix/conteo-reclamos-cerrados` |
| `hotfix/` | Corrección urgente sobre `main` | `hotfix/login-caido` |
| `refactor/` | Reorganización sin cambiar el comportamiento | `refactor/estilos-bandeja` |
| `docs/` | Documentación | `docs/actualizar-readme` |

Los mensajes de commit siguen el mismo tipo, en español: `feat: ...`, `fix: ...`, `refactor: ...`, `docs: ...`. Cada rama se integra a `develop` mediante un *pull request*.

---

<a id="scripts"></a>

## <img src="https://api.iconify.design/lucide/square-terminal.svg?color=%23008ccb" width="20" height="20" alt=""> Scripts disponibles

Desde la carpeta `gestionReportes/`:

| Comando | Descripción |
|---|---|
| `npm start` | Servidor de desarrollo en `localhost:4200` |
| `npm run build` | Compila para producción en `dist/gestion-reportes` |
| `npm run watch` | Compila en modo desarrollo y observa cambios |
| `npm test` | Ejecuta las pruebas unitarias con Karma |

---

<a id="proximos-pasos"></a>

## <img src="https://api.iconify.design/lucide/flag.svg?color=%23008ccb" width="20" height="20" alt=""> Próximos pasos

- [ ] Conectar con un backend real (API REST) y una base de datos.
- [ ] Autenticación real con JWT firmado en el servidor.
- [ ] Persistencia de los reclamos y almacenamiento real de las evidencias.
- [ ] Notificaciones en tiempo real entre agente y ciudadano.
- [ ] Validar el IDNYC contra un servicio oficial, si la ciudad lo ofrece.

---

<a id="equipo"></a>

## <img src="https://api.iconify.design/lucide/users.svg?color=%23008ccb" width="20" height="20" alt=""> Equipo

| Integrante | GitHub |
|---|---|
| Paul Céspedes | [@paulppcm](https://github.com/paulppcm) |
| Maximiliano Burgos | [@maximilianoburgospenailillo-svg](https://github.com/maximilianoburgospenailillo-svg) |
| Germán Castro | [@ChermanWest](https://github.com/ChermanWest) |
| Claudio Pinazo | [@CPN21](https://github.com/CPN21) |
| Benjamín Aguilera | [@Benjamin-Ag11](https://github.com/Benjamin-Ag11) |
| Fernanda Tobar | [@fernandatobar](https://github.com/fernandatobar) |
| José Quispe | [@programvic08](https://github.com/programvic08) |

---
<a id="licencia"></a>

## <img src="https://api.iconify.design/lucide/scale.svg?color=%23008ccb" width="20" height="20" alt=""> Licencia

Proyecto de uso académico, desarrollado para el curso **Tecnología Web**.
