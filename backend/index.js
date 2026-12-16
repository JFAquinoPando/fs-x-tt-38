import { existsSync } from "node:fs";
import express from "express";
import { loadEnvFile } from "node:process";
import { listar, traerAlumno, crearAlumno, borrarAlumno, borrarTodo, editarAlumno }
    from "./controladores/AlumnoControlador.js";
import { conectarBD } from "./configuracion/bd.js";

if (existsSync(".env")) {
    loadEnvFile();
}

const app = express();
const PORT = process.env.PORT || 3500;

app.use((peticion, respuesta, next) => {
    const origin = peticion.headers.origin;
    const allowedOrigins = process.env.CORS_ORIGINS
        ? process.env.CORS_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean)
        : null;

    if (!allowedOrigins || (origin && allowedOrigins.includes(origin))) {
        respuesta.setHeader("Access-Control-Allow-Origin", origin || "*");
    }
    respuesta.setHeader("Vary", "Origin");
    respuesta.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    respuesta.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

    if (peticion.method === "OPTIONS") {
        return respuesta.sendStatus(204);
    }
    next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(async (peticion, respuesta, next) => {
    await conectarBD();
    next();
});

const apiRouter = express.Router();

apiRouter.get("/", (peticion, respuesta) => {
    respuesta.send("Hola, debes ingresar a /api/alumnos para obtener el listado de los mismos");
});

/* CRUD ---> Create | Read | Update | Delete */
apiRouter.get("/alumnos", listar);
apiRouter.get("/alumnos/:id", traerAlumno);
apiRouter.post("/alumnos", crearAlumno);
apiRouter.delete("/alumnos/:id", borrarAlumno);
apiRouter.delete("/alumnos", borrarTodo); // borrar a todos los alumnos
apiRouter.put("/alumnos/:id", editarAlumno);

app.use("/api", apiRouter);

if (!process.env.VERCEL) {
    try {
        await conectarBD();
        app.listen(PORT, () => {
            console.log(`La app está ejecutándose en http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("No se pudo iniciar el servidor:", error.message);
        process.exitCode = 1;
    }
}

export default app;
