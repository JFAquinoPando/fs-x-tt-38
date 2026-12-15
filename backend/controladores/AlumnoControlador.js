import { Alumno } from "./../models/alumno.js";


function escaparRegex(texto) {
    return texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function listar(peticion, respuesta) {
    const pageSolicitada = Math.max(1, Number.parseInt(peticion.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(peticion.query.limit, 10) || 5));
    const search = typeof peticion.query.search === "string" ? peticion.query.search.trim() : "";
    const exAlumnoParam = peticion.query.exAlumno;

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
    await Alumno.deleteMany()
    respuesta.send({
        "resultado": "alumnos borrados"
    })
}

export async function traerAlumno(peticion, respuesta) {
    //await 
    const { id } = peticion.params
    console.log(peticion.params);
    const datos = await Alumno.findById(id).exec()
    console.log(datos);
    respuesta.send(datos)

}

export async function borrarAlumno(peticion, respuesta) {
    const { id } = peticion.params
    await Alumno.findByIdAndDelete(id)
    respuesta.send({
        "resultado": "alumno borrado",
        id
    })
}

export async function crearAlumno(peticion, respuesta) {
    //await conectarBD()
    const { nombre, edad, sexo, cursos, exAlumno } = peticion.body
    const resultado = await Alumno.create({
        nombre: nombre,
        edad: edad,
        sexo: sexo,
        cursos,
        exAlumno: exAlumno === undefined ? false : true
    })
    respuesta.status(201).json(resultado)
}

export async function editarAlumno(peticion, respuesta) {
    const { nombre, edad, sexo, cursos, exAlumno } = peticion.body
    const { id } = peticion.params
    const resultado = await Alumno.findByIdAndUpdate( id ,{
        nombre: nombre,
        edad: edad,
        sexo: sexo,
        cursos,
        exAlumno: exAlumno === undefined ? false : true
    })
    const res = resultado === null ? {"mensaje": "Alumno no existe..."} : resultado
    const codigo = resultado === null ? 404 : 200
    respuesta.status(codigo).json(res)

}