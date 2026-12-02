import express from "express";
import { loadEnvFile } from "node:process";
import { listar, traerAlumno, crearAlumno } from "./controladores/AlumnoControlador.js";
import { conectarBD } from "./configuracion/bd.js";

const app = express()
loadEnvFile()
const { PORT } = process.env

app.use(express.json())
app.use(express.urlencoded({ extended: true }))


try {
    await conectarBD()
    app.get("/", function (peticion, respuesta) {
        respuesta.send(`Hola, debes ingresar a /alumnos para obtener el listado de los mismos`)
    })
    
} catch (error) {
    app.get("/", function (peticion, respuesta) {
        respuesta.send(`Ahora tenemos un error con la BD`)
    })
}

/* CRUD ---> Create | Read | Update | Delete */
app.get("/alumnos", listar)
app.get("/alumnos/:id", traerAlumno)
app.post("/alumnos", crearAlumno)


app.listen(PORT, function () {
    console.log(`Hola, se está ejecutando la app en el puerto 3500, 
        ingresa a http://localhost:${PORT}`);

})