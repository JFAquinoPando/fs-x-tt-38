import { useState } from 'react';

const SEXO_OPCIONES = ['hombre', 'mujer', 'otro'];

export function AlumnoFormModal({ alumnoInicial, onClose, onSave, isSubmitting }) {
  const esEdicion = Boolean(alumnoInicial);

  const [nombre, setNombre] = useState(alumnoInicial?.nombre ?? '');
  const [edad, setEdad] = useState(
    alumnoInicial?.edad !== undefined ? String(alumnoInicial.edad) : ''
  );
  const [sexo, setSexo] = useState(alumnoInicial?.sexo ?? 'hombre');
  const [cursosTexto, setCursosTexto] = useState(
    Array.isArray(alumnoInicial?.cursos) ? alumnoInicial.cursos.join(', ') : ''
  );
  const [exAlumno, setExAlumno] = useState(Boolean(alumnoInicial?.exAlumno));
  const [validationError, setValidationError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();

    const nombreLimpio = nombre.trim();
    const edadNumero = Number(edad);
    const cursosLista = cursosTexto
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);

    if (!nombreLimpio) {
      setValidationError('El nombre es obligatorio.');
      return;
    }

    if (edad === '' || Number.isNaN(edadNumero) || edadNumero < 0) {
      setValidationError('Ingresá una edad válida (0 o mayor).');
      return;
    }

    if (!sexo.trim()) {
      setValidationError('Seleccioná un sexo.');
      return;
    }

    if (cursosLista.length === 0) {
      setValidationError('Ingresá al menos un curso (separados por coma).');
      return;
    }

    setValidationError('');
    onSave({
      nombre: nombreLimpio,
      edad: edadNumero,
      sexo: sexo.trim(),
      cursos: cursosLista,
      exAlumno,
    });
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-form-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <p className="eyebrow">{esEdicion ? 'Actualizar registro' : 'Nuevo registro'}</p>
            <h2 id="modal-form-title">
              {esEdicion ? `Editar a ${alumnoInicial.nombre}` : 'Agregar alumno'}
            </h2>
          </div>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            aria-label="Cerrar formulario"
            disabled={isSubmitting}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="alumno-form" noValidate>
          {validationError && (
            <div className="alert alert-error" role="alert">
              {validationError}
            </div>
          )}

          <div className="form-grid">
            <label className="field field-full">
              <span>Nombre</span>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Sebastián"
                required
                autoFocus
              />
            </label>

            <label className="field">
              <span>Edad</span>
              <input
                type="number"
                min="0"
                step="1"
                value={edad}
                onChange={(e) => setEdad(e.target.value)}
                placeholder="Ej. 24"
                required
              />
            </label>

            <label className="field">
              <span>Sexo</span>
              <select value={sexo} onChange={(e) => setSexo(e.target.value)}>
                {SEXO_OPCIONES.map((opcion) => (
                  <option key={opcion} value={opcion}>
                    {opcion.charAt(0).toUpperCase() + opcion.slice(1)}
                  </option>
                ))}
                {!SEXO_OPCIONES.includes(sexo) && sexo && (
                  <option value={sexo}>{sexo}</option>
                )}
              </select>
            </label>

            <label className="field field-full">
              <span>Cursos (separados por coma)</span>
              <input
                type="text"
                value={cursosTexto}
                onChange={(e) => setCursosTexto(e.target.value)}
                placeholder="Ej. Full Stack, Diseño G."
                required
              />
            </label>

            <label className="checkbox-field field-full">
              <input
                type="checkbox"
                checked={exAlumno}
                onChange={(e) => setExAlumno(e.target.checked)}
              />
              <span>Es ex-alumno</span>
            </label>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting
                ? 'Guardando...'
                : esEdicion
                  ? 'Guardar cambios'
                  : 'Crear alumno'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
