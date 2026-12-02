import { connect } from "mongoose";
import { loadEnvFile } from "node:process";

loadEnvFile()

const { MONGO_URI } = process.env

export async function conectarBD() {
    try {
        await connect(`${MONGO_URI}`)
        console.log("La conexión fue existosa, estamos en el puerto...");
    } catch (error) {
        console.error("Hemos tenido un error al conectarnos a la BASE:", error.message)
        /* process.exit(1) */
    }
    /* connect(`${MONGO_URI}`).then(
        function (resultado){
            console.log("La conexión fue existosa, estamos en el puerto:" , resultado.connections[0].port);
        }
    ).catch(
        function (error) {
            console.error("Hemos tenido un error al conectarnos a la BASE:", error.message)
            process.exit(1)
        }
    ) */
}