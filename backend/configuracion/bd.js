import { existsSync } from "node:fs";
import mongoose from "mongoose";
import { loadEnvFile } from "node:process";

if (existsSync(".env")) {
    loadEnvFile();
}

export async function conectarBD() {
    const { MONGO_URI } = process.env

    if (!MONGO_URI) {
        throw new Error("Falta configurar la variable MONGO_URI")
    }

    if (mongoose.connection.readyState === 1) {
        return mongoose.connection
    }

    try {
        await mongoose.connect(MONGO_URI)
        console.log("Conexión exitosa a MongoDB")
        return mongoose.connection
    } catch (error) {
        console.error("Error al conectarse a MongoDB:", error.message)
        throw error
    }
}