import { useEffect, useState } from 'react';
import {
  borrarAlumno,
  borrarTodosAlumnos,
  crearAlumno,
  editarAlumno,
  listarAlumnos,
} from './api/alumnosApi';
import { AlumnoFormModal } from './components/AlumnoFormModal';
import { ConfirmDialog } from './components/ConfirmDialog';

const LIMIT_OPCIONES = [5, 10, 20];

function App() {
  const [alumnos, setAlumnos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [filtro, setFiltro] = useState('');

  const [busqueda, setBusqueda] = useState('');
  const [busquedaDebounced, setBusquedaDebounced] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [reloadKey, setReloadKey] = useState(0);

  const [paginacion, setPaginacion] = useState({
    total: 0,
    page: 1,
    limit: 5,
    totalPages: 1,
    hasPrev: false,
    hasNext: false,
  });
  const [resumen, setResumen] = useState({
    total: 0,
    activos: 0,
    exAlumnos: 0,
  });

  const [formModalState, setFormModalState] = useState({ open: false, alumno: null });
  const [confirmState, setConfirmState] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setBusquedaDebounced(busqueda);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [busqueda]);

  useEffect(() => {
    let active = true;
    listarAlumnos({ page, limit, search: busquedaDebounced, exAlumno: filtro })
      .then((res) => {
        if (!active) return;
        const lista = Array.isArray(res) ? res : res?.datos ?? [];
        setAlumnos(lista);
        if (res?.paginacion) {
          setPaginacion(res.paginacion);
          if (res.paginacion.page !== page) {
            setPage(res.paginacion.page);
          }
        }
        if (res?.resumen) {
          setResumen(res.resumen);
        }
        setError('');
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'No se pudo cargar el listado de alumnos.');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [page, limit, busquedaDebounced, filtro, reloadKey]);

  function recargar() {
    setLoading(true);
    setError('');
    setReloadKey((k) => k + 1);
  }

  function handleChangePage(nuevaPagina) {
    if (nuevaPagina < 1 || nuevaPagina > paginacion.totalPages || nuevaPagina === page) {
      return;
    }
    setLoading(true);
    setPage(nuevaPagina);
  }

  function handleChangeLimit(nuevoLimit) {
    setLoading(true);
    setLimit(nuevoLimit);
    setPage(1);
  }

  function handleChangeFiltro(nuevoFiltro) {
    setLoading(true);
    setFiltro(nuevoFiltro);
    setPage(1);
  }

  async function handleSaveAlumno(datos) {
    setIsSubmitting(true);
    setError('');
    try {
      if (formModalState.alumno) {
        await editarAlumno(formModalState.alumno._id, datos);
        setFeedback(`Se actualizó a ${datos.nombre}.`);
      } else {
        await crearAlumno(datos);
        setFeedback(`Se agregó a ${datos.nombre}.`);
      }
      setFormModalState({ open: false, alumno: null });
      recargar();
    } catch (err) {
      setError(err.message || 'No se pudo guardar el alumno.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!confirmState) return;
    setIsSubmitting(true);
    setError('');
    try {
      if (confirmState.type === 'single') {
        await borrarAlumno(confirmState.alumno._id);
        setFeedback(`Se borró a ${confirmState.alumno.nombre}.`);
      } else if (confirmState.type === 'all') {
        await borrarTodosAlumnos();
        setFeedback('Se borraron todos los alumnos.');
        setPage(1);
      }
      setConfirmState(null);
      recargar();
    } catch (err) {
      setError(err.message || 'No se pudo completar el borrado.');
    } finally {
      setIsSubmitting(false);
    }
  }

  const inicioRango = paginacion.total === 0 ? 0 : (paginacion.page - 1) * paginacion.limit + 1;
  const finRango = Math.min(paginacion.page * paginacion.limit, paginacion.total);

  return (
    <div className="app-shell">
      <header className="hero-header">
        <div>
          <p className="eyebrow">Registro Académico · MongoDB</p>
          <h1>Gestión de Alumnos</h1>
          <p className="subtitle">
            Administrá el padrón completo: listá, agregá, editá o eliminá registros en tiempo real.
          </p>
        </div>

        <div className="stats-strip" aria-label="Resumen de alumnos">
          <div className="stat-box">
            <span className="stat-value">{resumen.total}</span>
            <span className="stat-label">Total</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">{resumen.activos}</span>
            <span className="stat-label">Activos</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">{resumen.exAlumnos}</span>
            <span className="stat-label">Ex-alumnos</span>
          </div>
        </div>
      </header>

      <section className="toolbar" aria-label="Acciones y búsqueda">
        <div className="search-wrap">
          <input
            type="search"
            className="search-input"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre"
            aria-label="Buscar alumnos por nombre"
          />
        </div>

        <div className="toolbar-actions">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={recargar}
            disabled={loading}
          >
            {loading ? 'Actualizando...' : 'Recargar'}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setFormModalState({ open: true, alumno: null })}
          >
            + Nuevo alumno
          </button>
          <button
            type="button"
            className="btn btn-danger-outline"
            disabled={resumen.total === 0 || loading}
            onClick={() => setConfirmState({ type: 'all' })}
          >
            Borrar todos
          </button>
          <select
            className="filter-select"
            aria-label="Filtrar por estado"
            value={filtro}
            onChange={(e) => handleChangeFiltro(e.target.value)}
          >
            <option value="">Todos</option>
            <option value="false">Cursando</option>
            <option value="true">Ex-alumno</option>
          </select>
        </div>
      </section>

      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
          <button type="button" className="btn-link" onClick={recargar}>
            Reintentar
          </button>
        </div>
      )}

      {feedback && !error && (
        <div className="alert alert-success" role="status">
          <span>{feedback}</span>
          <button
            type="button"
            className="btn-link"
            onClick={() => setFeedback('')}
            aria-label="Cerrar aviso"
          >
            Cerrar
          </button>
        </div>
      )}

      <main className="panel">
        {loading ? (
          <div className="state-box">
            <p>Cargando alumnos desde el servidor...</p>
          </div>
        ) : alumnos.length === 0 ? (
          <div className="state-box">
            <h2>
              {resumen.total === 0
                ? 'No hay alumnos registrados'
                : 'Sin resultados para esa búsqueda'}
            </h2>
            <p>
              {resumen.total === 0
                ? 'Creá un nuevo alumno para comenzar a poblar la base de datos.'
                : 'Probá con otro nombre o curso.'}
            </p>
          </div>
        ) : (
          <>
            <div className="table-scroll">
              <table className="alumnos-table">
                <thead>
                  <tr>
                    <th>Alumno</th>
                    <th>Edad</th>
                    <th>Sexo</th>
                    <th>Cursos</th>
                    <th>Estado</th>
                    <th className="col-actions">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {alumnos.map((alumno) => (
                    <tr key={alumno._id}>
                      <td>
                        <div className="cell-name">{alumno.nombre}</div>
                        <div className="cell-id">{alumno._id}</div>
                      </td>
                      <td className="mono">{alumno.edad}</td>
                      <td className="capitalize">{alumno.sexo}</td>
                      <td>
                        <div className="tags-list">
                          {(alumno.cursos ?? []).map((curso, idx) => (
                            <span key={`${alumno._id}-${idx}`} className="tag">
                              {curso}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`status-pill ${
                            alumno.exAlumno ? 'status-alumni' : 'status-active'
                          }`}
                        >
                          {alumno.exAlumno ? 'Ex-alumno' : 'Cursando'}
                        </span>
                      </td>
                      <td className="col-actions">
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-sm btn-ghost"
                            onClick={() => setFormModalState({ open: true, alumno })}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-danger-outline"
                            onClick={() => setConfirmState({ type: 'single', alumno })}
                          >
                            Borrar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <footer className="pagination-bar" aria-label="Paginación de alumnos">
              <div className="pagination-info">
                Mostrando <strong>{inicioRango}–{finRango}</strong> de{' '}
                <strong>{paginacion.total}</strong> alumnos
              </div>

              <div className="pagination-controls">
                <label className="limit-select-wrap">
                  <span>Por página</span>
                  <select
                    value={limit}
                    onChange={(e) => handleChangeLimit(Number(e.target.value))}
                    aria-label="Cantidad de alumnos por página"
                  >
                    {LIMIT_OPCIONES.map((op) => (
                      <option key={op} value={op}>
                        {op}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="pagination-buttons">
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    disabled={!paginacion.hasPrev || loading}
                    onClick={() => handleChangePage(paginacion.page - 1)}
                  >
                    Anterior
                  </button>
                  <span className="page-indicator mono">
                    {paginacion.page} / {paginacion.totalPages}
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    disabled={!paginacion.hasNext || loading}
                    onClick={() => handleChangePage(paginacion.page + 1)}
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            </footer>
          </>
        )}
      </main>

      {formModalState.open && (
        <AlumnoFormModal
          key={formModalState.alumno?._id ?? 'new'}
          alumnoInicial={formModalState.alumno}
          onClose={() => !isSubmitting && setFormModalState({ open: false, alumno: null })}
          onSave={handleSaveAlumno}
          isSubmitting={isSubmitting}
        />
      )}

      {confirmState && (
        <ConfirmDialog
          title={
            confirmState.type === 'all'
              ? '¿Borrar todos los alumnos?'
              : `¿Borrar a ${confirmState.alumno.nombre}?`
          }
          description={
            confirmState.type === 'all'
              ? `Esta acción eliminará permanentemente los ${resumen.total} registros de la base de datos.`
              : 'Esta acción eliminará el registro de forma permanente.'
          }
          confirmLabel={confirmState.type === 'all' ? 'Sí, borrar todos' : 'Sí, borrar'}
          onConfirm={handleConfirmDelete}
          onCancel={() => !isSubmitting && setConfirmState(null)}
          isSubmitting={isSubmitting}
        />
      )}
    </div>
  );
}

export default App;
