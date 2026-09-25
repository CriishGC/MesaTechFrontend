import axios from "axios";
import { apiRequest as msalApiRequest } from "../authConfig";

const API_BASE_URL =
    process.env.REACT_APP_API_BASE_URL ||
    "http://localhost:8080";


export async function requestConToken(
    instance,
    account,
    config
) {

    if (!account) {
        throw new Error(
            "No existe un usuario autenticado."
        );
    }


    // Obtiene Access Token desde MSAL
    const tokenResponse =
        await instance.acquireTokenSilent({
            ...msalApiRequest,
            account: account
        });


    const accessToken =
        tokenResponse.accessToken;


    // Ejecuta la petición agregando Bearer Token
    return axios({
        ...config,

        baseURL: API_BASE_URL,

        headers: {
            ...config.headers,

            Authorization:
                `Bearer ${accessToken}`,

            "Content-Type":
                "application/json"
        }
    });
}