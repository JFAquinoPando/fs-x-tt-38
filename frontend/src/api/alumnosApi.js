const BASE_URL = 'https://fs-x-tt-38.vercel.app/api/alumnos';

/**
 * Normalizes student form values into the payload expected by the backend.
 * Omits `exAlumno` when false so `exAlumno === undefined ? false : true` evaluates to false.
 */
function buildAlumnoPayload(alumno) {
  const payload = {
    nombre: alumno.nombre.trim(),
    edad: Number(alumno.edad),
    sexo: alumno.sexo.trim(),
    cursos: Array.isArray(alumno.cursos)
      ? alumno.cursos.map((c) => c.trim()).filter(Boolean)
      : String(alumno.cursos)
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean),
  };

  if (alumno.exAlumno) {
    payload.exAlumno = true;
  }

  return payload;
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Error HTTP ${response.status}`;
    try {
      const errorBody = await response.json();
      if (errorBody?.mensaje) {
        message = errorBody.mensaje;
      } else if (errorBody?.message) {
        message = errorBody.message;
      }
    } catch {
      // Ignore JSON parse failure on non-JSON error responses
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function listarAlumnos({ page = 1, limit = 5, search = '', exAlumno = '' } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search.trim()) {
    params.set('search', search.trim());
  }

  if (exAlumno === 'true' || exAlumno === 'false') {
    params.set('exAlumno', exAlumno);
  }

  return request(`${BASE_URL}?${params.toString()}`);
}

export function traerAlumno(id) {
  return request(`${BASE_URL}/${id}`);
}

export function crearAlumno(alumno) {
  return request(BASE_URL, {
    method: 'POST',
    body: JSON.stringify(buildAlumnoPayload(alumno)),
  });
}

export function editarAlumno(id, alumno) {
  return request(`${BASE_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(buildAlumnoPayload(alumno)),
  });
}

export function borrarAlumno(id) {
  return request(`${BASE_URL}/${id}`, {
    method: 'DELETE',
  });
}

export function borrarTodosAlumnos() {
  return request(BASE_URL, {
    method: 'DELETE',
  });
}
