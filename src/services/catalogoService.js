import {
    requestConToken
} from "./api";


export async function obtenerCategorias(
    instance,
    account
) {

    const response =
        await requestConToken(
            instance,
            account,
            {
                method: "GET",
                url: "/v1/catalogo/categorias"
            }
        );

    return response.data;
}


export async function obtenerPrioridades(
    instance,
    account
) {

    const response =
        await requestConToken(
            instance,
            account,
            {
                method: "GET",
                url: "/v1/catalogo/prioridades"
            }
        );

    return response.data;
}