import { existsSync } from "node:fs";
import mongoose from "mongoose";
import { loadEnvFile } from "node:process";

if (existsSync(".env")) {
    loadEnvFile();
}

export async function conectarBD() {
    const { MONGO_URI } = process.env;

    if (!MONGO_URI) {
        return null;
    }

    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    try {
        await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 3000 });
        console.log("Conexión exitosa a MongoDB");
        return mongoose.connection;
    } catch (error) {
        console.warn("No se pudo conectar a MongoDB, usando almacenamiento en memoria:", error.message);
        return null;
    }
}

export function estaConectadoBD() {
    return mongoose.connection.readyState === 1;
}
