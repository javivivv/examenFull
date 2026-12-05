# GameGo 🎮

Tienda online de videojuegos retro, desarrollada como Evaluación Final Transversal de **Desarrollo Full Stack (DSY1104)**.

- **Frontend:** React 19 + Vite + React Router + Bootstrap (react-bootstrap)
- **Backend:** microservicios Spring Boot 3.5 (Java 21) con API Gateway, Spring Security y JWT
- **Base de datos:** PostgreSQL (una base por microservicio), con migraciones Flyway
- **Infraestructura:** Docker y Docker Compose (despliegue opcional en Render)
- **Pruebas:** Jasmine + Karma (frontend, con cobertura) y JUnit 5 + Mockito (backend)

---

## Índice

1. [Inicio rápido con Docker](#1-inicio-rápido-con-docker)
2. [Cuentas de demostración](#2-cuentas-de-demostración)
3. [Guía de uso: cliente](#3-guía-de-uso-cliente)
4. [Guía de uso: administrador](#4-guía-de-uso-administrador)
5. [Probar la API (Swagger y Postman)](#5-probar-la-api-swagger-y-postman)
6. [Arquitectura](#6-arquitectura)
7. [Seguridad](#7-seguridad)
8. [Endpoints de la API](#8-endpoints-de-la-api)
9. [Base de datos](#9-base-de-datos)
10. [Pruebas automatizadas](#10-pruebas-automatizadas)
11. [Desarrollo sin Docker](#11-desarrollo-sin-docker)
12. [Variables de entorno](#12-variables-de-entorno)
13. [Despliegue en Render (opcional)](#13-despliegue-en-render-opcional)
14. [Limitaciones conocidas](#14-limitaciones-conocidas)

---

## 1. Inicio rápido con Docker

**Requisito único:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) abierto y funcionando.
No hace falta tener Java, Maven ni Node instalados: todo se compila dentro de Docker.

**Windows (PowerShell), desde la raíz del proyecto:**
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass   # permite ejecutar los scripts en esta terminal
.\scripts\02_probar_render_local.ps1                         # construye y levanta todo
```

**Mac / Linux:**
```bash
sh scripts/levantar.sh
```

**O directamente con Docker Compose** (desde la carpeta `backend/`):
```bash
docker compose up --build -d
```

La primera vez tarda varios minutos (descarga imágenes y dependencias). Después, espere **30 a 60 segundos**
a que Spring Boot termine de arrancar y abra:

| Qué | Dirección |
|---|---|
| 🛒 **Tienda** | http://localhost:3000 |
| 📘 **Swagger** (documentación de toda la API) | http://localhost:8080/swagger-ui.html |
| 🔌 API Gateway (ejemplo) | http://localhost:8080/api/v1/productos/ |
| 🗄️ PostgreSQL (DBeaver, pgAdmin…) | `localhost:5433` · usuario `gamego` · clave `gamego_local` |

**Detener:**
```powershell
.\scripts\03_detener_render_local.ps1                # conserva los datos
.\scripts\03_detener_render_local.ps1 -BorrarDatos   # también borra la base de datos (empezar de cero)
```
Mac / Linux: `sh scripts/detener.sh` (agregar `-v` para borrar los datos).

**Ver qué está pasando:** `docker compose ps` y `docker compose logs -f api-gateway` (desde `backend/`).

---

## 2. Cuentas de demostración

Se crean automáticamente la primera vez que arranca `cliente-service`. **No son credenciales reales.**

| Rol | Correo | Contraseña | Puede |
|---|---|---|---|
| **CLIENTE** | `demo@gmail.com` | `Demo1234` | Comprar y ver sus propios pedidos |
| **ADMIN** | `admin@gmail.com` | `Admin1234` | Todo lo anterior + panel de administración |

Las cuentas creadas con **"¿No tienes cuenta? Regístrate"** siempre quedan con rol CLIENTE:
el rol nunca se toma de lo que envía el navegador.

---

## 3. Guía de uso: cliente

1. Abra la tienda en http://localhost:3000. El catálogo se ve sin iniciar sesión.
2. Agregue juegos con **"Agregar al carrito"** (el ícono del carrito muestra la cantidad).
   No se pueden agregar más unidades que el stock disponible.
3. Abra el carrito → **Finalizar compra**. Si no ha iniciado sesión, el carrito le ofrece ir a iniciar sesión.
4. Inicie sesión con `demo@gmail.com` / `Demo1234`.
5. Vuelva al carrito → **Finalizar compra** → complete dirección, comuna y medio de pago → **Confirmar**.
   La compra crea, en orden, el **pedido** (descuenta el stock), el **pago** y el **despacho**.
6. En la barra aparece **"Mis pedidos"**: ahí está el historial de compras con su estado.

---

## 4. Guía de uso: administrador

### Cómo entrar al panel

1. En la tienda, presione **"Iniciar sesión"** (arriba a la derecha).
2. Ingrese `admin@gmail.com` / `Admin1234`.
3. En la barra de navegación aparece el enlace **"Administración"** (solo lo ven los administradores). Haga clic.
4. También se puede entrar directo a **http://localhost:3000/admin**. Si no hay sesión, la tienda pide iniciar
   sesión y después vuelve sola al panel.

### Qué se puede hacer

El panel tiene tres pestañas:

**📦 Productos** (CRUD completo)
- **Crear:** botón **"+ Nuevo producto"** → complete el formulario → **"Crear producto"**.
    - *Código:* identificador único en minúsculas con guiones (ej: `god-of-war`).
    - *Imagen:* un archivo de la carpeta `public/imagenes` (ej: `imagenes/bioshock.jpg`) o una URL `https://…`.
      Se muestra una vista previa.
    - *Tráiler:* opcional, URL de YouTube.
    - *Sección:* "Destacados" u "Otros productos" (dónde aparece en la tienda).
- **Editar:** botón **"Editar"** en la fila del producto → cambie los datos → **"Guardar cambios"**.
- **Eliminar:** botón **"Eliminar"** → confirmar en la ventana que aparece.
- El formulario valida los datos antes de enviarlos, y el backend los vuelve a validar.
  Si el código ya existe, se muestra el error del servidor sin cerrar el formulario.
- Los productos sin stock aparecen con el número en rojo.

**🧾 Pedidos**
- Lista de todos los pedidos de la tienda (los más recientes primero), con cliente, fecha, productos y total.
- Para **cambiar el estado**, elija uno nuevo en la columna "Cambiar estado":
  `CREADO → PAGADO → ENVIADO → ENTREGADO` (o `CANCELADO`). El cambio se guarda al instante.

**👥 Clientes**
- Lista de cuentas registradas con su rol y fecha de registro. **Nunca se muestran contraseñas.**
- Se puede eliminar una cuenta. El administrador no puede eliminar su propia cuenta.

### Demostrar el control de acceso por rol

| Prueba | Resultado esperado |
|---|---|
| Entrar a `/admin` **sin sesión** | Redirige a la pantalla de inicio de sesión |
| Entrar a `/admin` con **`demo@gmail.com`** (CLIENTE) | Pantalla **"Acceso denegado"** |
| Entrar a `/admin` con **`admin@gmail.com`** (ADMIN) | Panel de administración |
| Llamar `DELETE /api/v1/productos/1` con el token de un CLIENTE (Swagger o Postman) | **403 Prohibido** |

> La protección de pantallas del frontend es una comodidad para el usuario. **La seguridad real está en el
> backend:** aunque alguien lograra ver el panel, el API Gateway rechaza sus peticiones si su token no tiene rol ADMIN.

---

## 5. Probar la API (Swagger y Postman)

### Swagger: http://localhost:8080/swagger-ui.html

Un solo Swagger para los 5 microservicios: arriba a la derecha se elige el servicio
(Productos, Clientes, Pedidos, Pagos, Despachos). Cada endpoint indica quién puede usarlo y sus códigos de respuesta.

Para probar un endpoint protegido:
1. Elija **Clientes** → `POST /api/v1/clientes/login` → **Try it out** → cuerpo:
   ```json
   { "email": "admin@gmail.com", "password": "Admin1234" }
   ```
   → **Execute**.
2. Copie el valor de `accessToken` de la respuesta.
3. Presione **Authorize** (candado, arriba a la derecha), pegue el token y confirme.
4. Ahora las pruebas se ejecutan como ese usuario. Repita con `demo@gmail.com` para ver los **403**.

Las pruebas de Swagger pasan por el API Gateway, así que respetan la seguridad real.

### Postman

Importe `postman_gateway_8080.json` (local) o `postman_render_online.json` (Render). Ejecute primero
**"Login"**: guarda el token automáticamente y las demás peticiones lo usan.

---

## 6. Arquitectura

```
                Navegador (tienda React, puerto 3000)
                          │  Authorization: Bearer <accessToken>
                          ▼
                 API Gateway :8080 ── Spring Security: valida el JWT y el ROL
                          │            agrega X-Usuario-Id / X-Usuario-Rol
     ┌──────────────┬─────┴────────┬──────────────┬───────────────┐
     ▼              ▼              ▼              ▼               ▼
 cliente-service producto-service pedido-service pago-service despacho-service
   :8081           :8082           :8083          :8084          :8085
 login, JWT,     catálogo y      pedidos;       pagos; marca   despachos
 registro,       stock           llama a        el pedido      programados
 contacto                        cliente y      como PAGADO
                                 producto
     │              │              │              │               │
     ▼              ▼              ▼              ▼               ▼
 cliente_db     producto_db     pedido_db       pago_db       despacho_db   (PostgreSQL)
```

- El **API Gateway** es la única puerta de entrada desde el navegador. En Docker, solo el gateway, la tienda y
  PostgreSQL publican puertos: los microservicios quedan en la red interna.
- Cada microservicio tiene su **propia base de datos** (patrón *database per service*).
- Los servicios se comunican por HTTP con **WebClient** (ej: al crear un pedido, `pedido-service` valida el
  cliente y descuenta el stock en `producto-service`).
- Respuestas con **HATEOAS** (enlaces `_links` en cada recurso).

### Estructura del proyecto

```
examenFull/
├── src/                        Frontend React
│   ├── api/cliente.js          Cliente HTTP: tokens, renovación de sesión, llamadas a la API
│   ├── componentes/            Componentes (tienda, formularios, panel admin en componentes/admin/)
│   ├── paginas/                Pantallas PaginaAdmin y PaginaMisPedidos
│   ├── hooks/                  useCarrito, useSesion, useProductos
│   ├── utils/                  Validaciones, sesión, formato
│   ├── Rutas.jsx               Mapa de pantallas (React Router)
│   └── App.jsx                 Pantalla de la tienda
├── test/                       Pruebas Jasmine/Karma del frontend
├── public/imagenes/            Imágenes de los productos
├── backend/
│   ├── api-gateway/            Puerta de entrada + Spring Security + Swagger central
│   ├── cliente-service/        Cuentas, login con JWT, roles, contacto
│   ├── producto-service/       Catálogo y stock
│   ├── pedido-service/         Pedidos
│   ├── pago-service/           Pagos
│   ├── despacho-service/       Despachos
│   ├── eureka-server/          Descubrimiento de servicios (para ejecución local sin Docker)
│   ├── docker/postgres/        Script que crea las 5 bases de datos
│   ├── render/docker/          Dockerfiles que usa Render
│   └── docker-compose.yml      Solución completa en Docker
├── Dockerfile, nginx.conf      Imagen Docker de la tienda
├── scripts/                    Scripts para levantar, detener y validar
├── postman_*.json              Colecciones de Postman
└── render.yaml(.template)      Configuración de Render
```

---

## 7. Seguridad

| Mecanismo | Dónde | Cómo |
|---|---|---|
| **Contraseñas cifradas** | cliente-service | Hash **BCrypt**; nunca se guarda ni se devuelve la contraseña |
| **Spring Security** | cliente-service y api-gateway | API *stateless* (sin sesiones en el servidor), sin CSRF ni formularios |
| **JWT** | emite cliente-service, valida api-gateway | Firma HMAC-SHA con la clave `JWT_SECRET` (compartida) |
| **Roles** | api-gateway | `CLIENTE` y `ADMIN`, reglas por ruta y método HTTP |
| **Propiedad de los datos** | pedido, pago y despacho | Un CLIENTE solo crea, paga y despacha **sus propios** pedidos (si no, 403) |

### Tokens

| | Access token | Refresh token |
|---|---|---|
| Duración | 15 minutos | 7 días |
| Uso | Se envía en **cada** petición: `Authorization: Bearer …` | Solo sirve para pedir tokens nuevos (`POST /api/v1/clientes/refresh`) |
| Contenido | id, correo, nombre, **rol** | id |

Cuando el access token vence, la tienda lo **renueva sola** con el refresh token y reintenta la petición:
el usuario no lo nota. Si el refresh token también venció, la sesión se cierra con el aviso
"Tu sesión expiró". El contenido de un JWT se puede leer (pruebe pegándolo en jwt.io), pero no modificar:
cambiar el rol invalida la firma.

### Permisos

| Quién | Qué puede hacer |
|---|---|
| **Público** | Ver productos · login · registro · renovar sesión · formulario de contacto · Swagger |
| **CLIENTE o ADMIN** | Crear pedido, pago y despacho · ver "mis pedidos" |
| **Solo ADMIN** | Crear, editar y eliminar productos · listar clientes, pedidos, pagos y despachos · cambiar estados · eliminar registros |

Errores: **401** = no hay token o venció · **403** = el rol no tiene permiso.

---

## 8. Endpoints de la API

Todas las rutas pasan por el gateway (`http://localhost:8080`) y están **versionadas** en `/api/v1`.

| Servicio | Método y ruta | Acceso |
|---|---|---|
| **Clientes** | `POST /api/v1/clientes/login` · `POST /registro` · `POST /refresh` · `POST /contacto` | Público |
| | `GET /api/v1/clientes/` · `GET /{id}` · `DELETE /{id}` | ADMIN |
| **Productos** | `GET /api/v1/productos/` · `GET /{id}` | Público |
| | `POST /api/v1/productos/` · `PUT /{id}` · `DELETE /{id}` · `POST /{id}/descontar-stock` | ADMIN |
| **Pedidos** | `POST /api/v1/pedidos/` · `GET /mios` | CLIENTE o ADMIN |
| | `GET /api/v1/pedidos/` · `GET /{id}` · `PATCH /{id}/estado` · `DELETE /{id}` | ADMIN |
| **Pagos** | `POST /api/v1/pagos/` (el monto se toma del pedido) | CLIENTE o ADMIN |
| | `GET /api/v1/pagos/` · `GET /{id}` · `DELETE /{id}` | ADMIN |
| **Despachos** | `POST /api/v1/despachos/` | CLIENTE o ADMIN |
| | `GET /api/v1/despachos/` · `GET /{id}` · `DELETE /{id}` | ADMIN |

Ejemplos de cuerpos:
```json
POST /api/v1/pedidos/     { "clienteId": 1, "items": [ { "productoId": 1, "cantidad": 2 } ] }
POST /api/v1/pagos/       { "pedidoId": 1, "metodo": "TARJETA_DEBITO" }
POST /api/v1/despachos/   { "pedidoId": 1, "direccion": "Av. Siempre Viva 123", "comuna": "Santiago" }
```

Formato de los errores (igual en todos los servicios y en el gateway):
```json
{ "fecha": "...", "estado": 403, "error": "Prohibido", "mensajes": ["..."], "ruta": "/api/v1/productos/1" }
```

---

## 9. Base de datos

- **PostgreSQL 16** en Docker, con **una base por microservicio**: `cliente_db`, `producto_db`, `pedido_db`,
  `pago_db` y `despacho_db` (las crea `backend/docker/postgres/init.sql`).
- Las tablas las crea **Flyway** al arrancar cada servicio, con los scripts `src/main/resources/db/migration/V*.sql`.
- Relaciones: un `pedido` tiene varios `items_pedido` (clave foránea `pedido_id`). Entre servicios, las
  relaciones son por id (ej: `pedidos.cliente_id`), porque cada servicio es dueño de sus datos.
- Datos iniciales: el catálogo de juegos y las dos cuentas demo se cargan solos.
- Los datos **se conservan** entre reinicios (volumen `pgdata`). Para empezar de cero: `docker compose down -v`.
- Para explorar las tablas: conectar DBeaver o pgAdmin a `localhost:5433`, usuario `gamego`, clave `gamego_local`.
- Sin Docker (ej: ejecutando un servicio desde IntelliJ), cada servicio usa **H2 en memoria**.

---

## 10. Pruebas automatizadas

### Frontend: Jasmine + Karma (requiere Node y Google Chrome)
```bash
npm install
npm test               # ejecuta las pruebas una vez y genera la cobertura
npm run test:watch     # repite las pruebas al guardar cambios
```
- **64 pruebas**: renderizado de componentes, props, estado, eventos y DOM, rutas protegidas por rol,
  sesión con tokens (incluida la renovación) y validaciones.
- **Reporte de cobertura:** abrir `coverage/html/index.html` en el navegador.
- No llaman al backend real: `fetch` se reemplaza por respuestas simuladas.
- Sin Chrome, se puede usar Edge:
  `$env:CHROME_BIN="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"` antes de `npm test`.

### Backend: JUnit 5 + Mockito (requiere JDK 21+ y Maven)
```bash
cd backend
mvn clean test
```
Incluye pruebas de los servicios, de la creación y validación de tokens JWT (vencidos, alterados, firmados con
otra clave) y de las reglas de propiedad de los pedidos.

---

## 11. Desarrollo sin Docker

Para trabajar en el frontend con recarga instantánea:

1. Levantar el backend con Docker (sección 1).
2. En otra terminal:
   ```bash
   npm install
   npm run dev          # http://localhost:5173
   ```
   La tienda usa `http://localhost:8080` como API. El gateway ya permite peticiones desde el puerto 5173.

Requisitos para desarrollar: Node 20.19+ o 22.12+, JDK 21+ y Maven
(`.\scripts\00_verificar_requisitos.ps1` los revisa).

Después de cambiar el frontend, la tienda de Docker (puerto 3000) se actualiza con:
`docker compose up --build -d frontend` (desde `backend/`).

---

## 12. Variables de entorno

`backend/docker-compose.yml` trae valores de desarrollo. Para cambiarlos sin editar el archivo, copie
`backend/.env.example` como `backend/.env` (este archivo no se sube a GitHub):

| Variable | Para qué |
|---|---|
| `JWT_SECRET` | Clave para firmar y validar los JWT (mínimo 32 caracteres). **Debe ser la misma** en cliente-service y api-gateway |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` | Credenciales de PostgreSQL |
| `CORS_ALLOWED_ORIGINS` | Orígenes que pueden llamar al gateway (ya incluye los puertos 3000 y 5173) |
| `VITE_API_URL` | URL del gateway que usa la tienda (archivo `.env` en la raíz; ver `.env.example`) |

Ninguna credencial real está en el repositorio: los valores incluidos son solo para desarrollo local.

---

## 13. Despliegue en Render (opcional)

1. Generar el Blueprint con un prefijo único: `.\scripts\configurar-render.ps1 -Prefijo nombreunico`
2. Subir el proyecto a GitHub y, en Render: **New → Blueprint** → elegir el repositorio.
3. Abrir `https://nombreunico-gamego-web.onrender.com`.

Antes de desplegar esta versión hay que agregar en `render.yaml`:
- `JWT_SECRET` con **el mismo valor** en `cliente-service` y `gateway`.
- En el sitio estático, una regla *rewrite* de `/*` a `/index.html`, para que rutas como `/admin` funcionen al recargar.

Limitaciones de Render Free: los servicios **se duermen tras ~15 min** sin uso (tardan hasta ~1 min en despertar),
usan **H2 en memoria** (se pierden los datos al reiniciar) y cada microservicio tiene una URL pública.

---

## 14. Limitaciones conocidas

Proyecto con fines educativos:

- **El pago es una simulación:** siempre queda `APROBADO`.
- **Sin compensación automática:** si falla el descuento de stock a mitad de un pedido de varios juegos, no se
  revierte solo (el stock se valida completo antes de descontar para minimizar el riesgo).
- **Un JWT no se puede anular antes de que venza** (propio de los tokens sin estado). Por eso el access token dura solo 15 minutos.
- **En Render** cada microservicio tiene URL pública y se podría llamar saltándose el gateway. En Docker no ocurre,
  porque solo el gateway publica su puerto.