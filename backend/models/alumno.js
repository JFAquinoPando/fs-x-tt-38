import mongoose from "mongoose";

const alumnoSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
    },
    exAlumno: {
        type: Boolean,
        required: false,
    },
    edad: {
        type: Number,
        required: true,
        min: 0,
    },
    sexo: {
        type: String,
        required: true,
    },
    cursos: {
        type: [String],
        required: true,
    },
});

export const Alumno = mongoose.model("Alumno", alumnoSchema, "alumnoz");

/* export default Alumno; */
