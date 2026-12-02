import mongoose from "mongoose";
import { Alumno } from "./../models/alumno.js";
import { conectarBD } from "../configuracion/bd.js";


export async function listar(peticion, respuesta) {
    await conectarBD()
    const datos = await Alumno.find({}).exec()
    console.log(datos);
    respuesta.send(datos)
}

export async function traerAlumno(peticion, respuesta) {
    //await 
    const { id } = peticion.params
    console.log(peticion.params);
    const datos = await Alumno.findById(id).exec()
    console.log(datos);
    respuesta.send(datos)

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