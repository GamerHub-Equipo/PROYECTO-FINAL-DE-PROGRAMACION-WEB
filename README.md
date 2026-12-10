# GamerHub — Tienda en línea

Proyecto final de Programación Web Full Stack (ITLA) — Docente: Luis Soto.

Backend con Node.js, Express, MongoDB (Mongoose), MVC y JWT. Frontend con HTML, CSS y JavaScript.

## Integrantes

| Integrante | Área |
|---|---|
| Ashley Feliz | Autenticación y usuarios, productos y catálogo |
| Abel | Carrito y pedidos |
| Gilberto Feliz | Panel de administración, seed y documentación |

## Instalación

Antes de iniciar, crea `backend/.env` localmente y configura las variables indicadas abajo. 

```bash
cd backend
npm install
npm run seed
npm run dev
```

Luego abrir `frontend/index.html` con Live Server. El backend corre en `http://localhost:3000`.

## Variables de entorno (`backend/.env`)

| Variable | Ejemplo |
|---|---|
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/gamerhub` |
| `PORT` | `3000` |
| `JWT_SECRET` | una clave secreta cualquiera |

## Credenciales de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Admin | admin@tienda.com | admin123 |
| Cliente | cliente@tienda.com | cliente123 |

## Endpoints

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/auth/registro` | Público |
| POST | `/auth/login` | Público |
| GET | `/productos?buscar=&categoria=` | Público |
| GET | `/productos/:id` | Público |
| POST | `/productos` | Admin |
| PUT | `/productos/:id` | Admin |
| DELETE | `/productos/:id` | Admin |
| POST | `/pedidos` | Cliente |
| GET | `/pedidos/mis-pedidos` | Cliente |
| GET | `/pedidos` | Admin |
| PUT | `/pedidos/:id/estado` | Admin |
