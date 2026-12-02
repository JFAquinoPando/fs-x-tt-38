# Backend de gestión de alumnos

API REST desarrollada con Node.js, Express y MongoDB/Mongoose para gestionar alumnos.

## Requisitos

- Node.js compatible con `loadEnvFile()` (versión 20.12 o superior)
- MongoDB ejecutándose localmente o una URL de MongoDB válida
- npm

## Instalación

```powershell
cd backend
npm install
```

Crea `backend/.env` con:

```env
MONGO_URI=mongodb://127.0.0.1:27017/maquina_de_ale
PORT=3500
JWT_SECRET=define_un_secreto_seguro
```

No subas `.env` al repositorio. Contiene datos de configuración privados.

## Ejecución

```powershell
cd backend
npm run correr
```

El servidor inicia solamente después de conectarse a MongoDB.

- API: `http://localhost:3500`
- Listado: `http://localhost:3500/alumnos`

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/` | Mensaje de bienvenida |
| `GET` | `/alumnos` | Lista todos los alumnos |
| `GET` | `/alumnos/:id` | Obtiene un alumno por su ID |
| `POST` | `/alumnos` | Crea un alumno |

### Crear alumno

```json
{
  "nombre": "Ana Pérez",
  "edad": 20,
  "sexo": "Femenino",
  "cursos": ["Node.js", "MongoDB"],
  "exAlumno": false
}
```

Ejemplo:

```powershell
curl -Method Post `
  -Uri "http://localhost:3500/alumnos" `
  -ContentType "application/json" `
  -Body '{"nombre":"Ana Pérez","edad":20,"sexo":"Femenino","cursos":["Node.js","MongoDB"],"exAlumno":false}'
```

## Modelo

Los documentos se guardan en la colección `alumnoz` y contienen:

- `nombre`: texto requerido
- `edad`: número requerido, no negativo
- `sexo`: texto requerido
- `cursos`: arreglo de textos requerido
- `exAlumno`: booleano opcional
