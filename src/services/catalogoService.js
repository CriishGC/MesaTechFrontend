import {
    requestConToken
} from "./api";


export async function obtenerCatalogo(
    instance,
    account
) {

    const response =
        await requestConToken(
            instance,
            account,
            {
                method: "GET",
                url: "/v1/catalogo"
            }
        );

    return response.data;
}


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


export async function crearCategoria(
    instance,
    account,
    categoria
) {

    const response =
        await requestConToken(
            instance,
            account,
            {
                method: "POST",
                url: "/v1/catalogo/categorias",
                data: categoria
            }
        );

    return response.data;
}


export async function actualizarCategoria(
    instance,
    account,
    id,
    categoria
) {

    const response =
        await requestConToken(
            instance,
            account,
            {
                method: "PUT",
                url: `/v1/catalogo/categorias/${id}`,
                data: categoria
            }
        );

    return response.data;
}


export async function eliminarCategoria(
    instance,
    account,
    id
) {

    await requestConToken(
        instance,
        account,
        {
            method: "DELETE",
            url: `/v1/catalogo/categorias/${id}`
        }
    );

}


export async function crearPrioridad(
    instance,
    account,
    prioridad
) {

    const response =
        await requestConToken(
            instance,
            account,
            {
                method: "POST",
                url: "/v1/catalogo/prioridades",
                data: prioridad
            }
        );

    return response.data;
}


export async function actualizarPrioridad(
    instance,
    account,
    id,
    prioridad
) {

    const response =
        await requestConToken(
            instance,
            account,
            {
                method: "PUT",
                url: `/v1/catalogo/prioridades/${id}`,
                data: prioridad
            }
        );

    return response.data;
}


export async function eliminarPrioridad(
    instance,
    account,
    id
) {

    await requestConToken(
        instance,
        account,
        {
            method: "DELETE",
            url: `/v1/catalogo/prioridades/${id}`
        }
    );

}