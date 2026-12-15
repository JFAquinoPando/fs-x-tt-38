import express from "express";
import { loadEnvFile } from "node:process";
import { listar, traerAlumno, crearAlumno, borrarAlumno, borrarTodo, editarAlumno } 
    from "./controladores/AlumnoControlador.js";
import { conectarBD } from "./configuracion/bd.js";

const app = express()
loadEnvFile()
const PORT = process.env.PORT || 3500

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

/* CRUD ---> Create | Read | Update | Delete */
app.get("/alumnos", listar)
app.get("/alumnos/:id", traerAlumno)
app.post("/alumnos", crearAlumno)
app.delete("/alumnos/:id", borrarAlumno)
app.delete("/alumnos", borrarTodo) // borrar a todos los alumnos
app.put("/alumnos/:id", editarAlumno)

async function iniciarServidor() {
    try {
        await conectarBD()

        app.get("/", function (peticion, respuesta) {
            respuesta.send("Hola, debes ingresar a /alumnos para obtener el listado de los mismos")
        })

        app.listen(PORT, function () {
            console.log(`La app está ejecutándose en http://localhost:${PORT}`)
        })
    } catch (error) {
        console.error("No se pudo iniciar el servidor:", error.message)
        process.exitCode = 1
    }
}

await iniciarServidor()