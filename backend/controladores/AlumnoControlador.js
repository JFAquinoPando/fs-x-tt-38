import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { estaConectadoBD } from "../configuracion/bd.js";
import { Alumno } from "./../models/alumno.js";

function cargarBackupInicial() {
    try {
        const rutaBackup = new URL("../backups/alumnoz-20261215-191458.json", import.meta.url);
        const contenido = readFileSync(rutaBackup, "utf8");
        const parsed = JSON.parse(contenido);
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.warn("No se pudo cargar el backup inicial en memoria:", error.message);
        return [];
    }
}

let memoriaAlumnos = cargarBackupInicial();

function escaparRegex(texto) {
    return texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizarExAlumno(exAlumno) {
    return exAlumno === undefined || exAlumno === false ? false : true;
}

export async function listar(peticion, respuesta) {
    const pageSolicitada = Math.max(1, Number.parseInt(peticion.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(peticion.query.limit, 10) || 5));
    const search = typeof peticion.query.search === "string" ? peticion.query.search.trim() : "";
    const exAlumnoParam = peticion.query.exAlumno;

    if (!estaConectadoBD()) {
        const termino = search.toLowerCase();
        const filtrados = memoriaAlumnos.filter((alumno) => {
            const coincideBusqueda =
                !termino ||
                alumno.nombre?.toLowerCase().includes(termino) ||
                (Array.isArray(alumno.cursos) &&
                    alumno.cursos.some((curso) => curso.toLowerCase().includes(termino)));

            const coincideEstado =
                exAlumnoParam === "true"
                    ? alumno.exAlumno === true
                    : exAlumnoParam === "false"
                      ? alumno.exAlumno !== true
                      : true;

            return coincideBusqueda && coincideEstado;
        });

        const totalFiltrados = filtrados.length;
        const totalGeneral = memoriaAlumnos.length;
        const totalExAlumnos = memoriaAlumnos.filter((a) => a.exAlumno === true).length;
        const totalPages = Math.max(1, Math.ceil(totalFiltrados / limit));
        const page = Math.min(pageSolicitada, totalPages);
        const skip = (page - 1) * limit;
        const datos = filtrados.slice(skip, skip + limit);

        return respuesta.send({
            datos,
            paginacion: {
                total: totalFiltrados,
                page,
                limit,
                totalPages,
                hasPrev: page > 1,
                hasNext: page < totalPages,
            },
            resumen: {
                total: totalGeneral,
                activos: totalGeneral - totalExAlumnos,
                exAlumnos: totalExAlumnos,
            },
        });
    }

    const filtro = {};

    if (search) {
        filtro.$or = [
            { nombre: { $regex: escaparRegex(search), $options: "i" } },
            { cursos: { $regex: escaparRegex(search), $options: "i" } },
        ];
    }

    if (exAlumnoParam === "true") {
        filtro.exAlumno = true;
    } else if (exAlumnoParam === "false") {
        filtro.exAlumno = { $ne: true };
    }

    const [totalFiltrados, totalGeneral, totalExAlumnos] = await Promise.all([
        Alumno.countDocuments(filtro),
        Alumno.countDocuments(),
        Alumno.countDocuments({ exAlumno: true }),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalFiltrados / limit));
    const page = Math.min(pageSolicitada, totalPages);
    const skip = (page - 1) * limit;

    const datos = await Alumno.find(filtro)
        .sort({ _id: 1 })
        .skip(skip)
        .limit(limit)
        .exec();

    respuesta.send({
        datos,
        paginacion: {
            total: totalFiltrados,
            page,
            limit,
            totalPages,
            hasPrev: page > 1,
            hasNext: page < totalPages,
        },
        resumen: {
            total: totalGeneral,
            activos: totalGeneral - totalExAlumnos,
            exAlumnos: totalExAlumnos,
        },
    });
}

export async function borrarTodo(peticion, respuesta) {
    if (!estaConectadoBD()) {
        memoriaAlumnos = [];
        return respuesta.send({
            resultado: "alumnos borrados",
        });
    }

    await Alumno.deleteMany();
    respuesta.send({
        resultado: "alumnos borrados",
    });
}

export async function traerAlumno(peticion, respuesta) {
    const { id } = peticion.params;

    if (!estaConectadoBD()) {
        const encontrado = memoriaAlumnos.find((a) => a._id === id) ?? null;
        return respuesta.send(encontrado);
    }

    const datos = await Alumno.findById(id).exec();
    respuesta.send(datos);
}

export async function borrarAlumno(peticion, respuesta) {
    const { id } = peticion.params;

    if (!estaConectadoBD()) {
        memoriaAlumnos = memoriaAlumnos.filter((a) => a._id !== id);
        return respuesta.send({
            resultado: "alumno borrado",
            id,
        });
    }

    await Alumno.findByIdAndDelete(id);
    respuesta.send({
        resultado: "alumno borrado",
        id,
    });
}

export async function crearAlumno(peticion, respuesta) {
    const { nombre, edad, sexo, cursos, exAlumno } = peticion.body;

    if (!estaConectadoBD()) {
        const nuevo = {
            _id: randomBytes(12).toString("hex"),
            nombre,
            edad: Number(edad),
            sexo,
            cursos,
            exAlumno: normalizarExAlumno(exAlumno),
        };
        memoriaAlumnos.push(nuevo);
        return respuesta.status(201).json(nuevo);
    }

    const resultado = await Alumno.create({
        nombre: nombre,
        edad: edad,
        sexo: sexo,
        cursos,
        exAlumno: exAlumno === undefined ? false : true,
    });
    respuesta.status(201).json(resultado);
}

export async function editarAlumno(peticion, respuesta) {
    const { nombre, edad, sexo, cursos, exAlumno } = peticion.body;
    const { id } = peticion.params;

    if (!estaConectadoBD()) {
        const idx = memoriaAlumnos.findIndex((a) => a._id === id);
        if (idx === -1) {
            return respuesta.status(404).json({ mensaje: "Alumno no existe..." });
        }
        const anterior = memoriaAlumnos[idx];
        memoriaAlumnos[idx] = {
            ...anterior,
            nombre,
            edad: Number(edad),
            sexo,
            cursos,
            exAlumno: normalizarExAlumno(exAlumno),
        };
        return respuesta.status(200).json(memoriaAlumnos[idx]);
    }

    const resultado = await Alumno.findByIdAndUpdate(id, {
        nombre: nombre,
        edad: edad,
        sexo: sexo,
        cursos,
        exAlumno: exAlumno === undefined ? false : true,
    });
    const res = resultado === null ? { mensaje: "Alumno no existe..." } : resultado;
    const codigo = resultado === null ? 404 : 200;
    respuesta.status(codigo).json(res);
}
