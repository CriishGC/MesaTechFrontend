import axios from "axios";

import { apiRequest } from "../authConfig";


const API_BASE_URL =
    (
        process.env.REACT_APP_API_BASE_URL ||
        ""
    ).replace(
        /\/+$/,
        ""
    );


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


    if (!API_BASE_URL) {

        throw new Error(
            "REACT_APP_API_BASE_URL no está configurada."
        );

    }


    const tokenResponse =
        await instance.acquireTokenSilent({
            ...apiRequest,
            account: account
        });


    const accessToken =
        tokenResponse.accessToken;


        console.log(
    "API REQUEST:",
    config.method,
    `${API_BASE_URL}${config.url}`
);

    return axios({

        ...config,

        baseURL:
            API_BASE_URL,

        headers: {

            ...config.headers,

            Authorization:
                `Bearer ${accessToken}`,

            "Content-Type":
                "application/json"

        }

    });
}