import { requestConToken } from "./api";


export async function crearSolicitud(
    instance,
    account,
    solicitud
) {

    const response =
        await requestConToken(
            instance,
            account,
            {
                method: "POST",
                url: "/v1/solicitudes",
                data: solicitud
            }
        );

    return response.data;
}


export async function obtenerMisSolicitudes(
    instance,
    account
) {

    const response =
        await requestConToken(
            instance,
            account,
            {
                method: "GET",
                url: "/v1/solicitudes/mias"
            }
        );

    return response.data;
}


export async function obtenerTodasSolicitudes(
    instance,
    account
) {

    const response =
        await requestConToken(
            instance,
            account,
            {
                method: "GET",
                url: "/v1/solicitudes"
            }
        );

    return response.data;
}


export async function actualizarEstadoSolicitud(
    instance,
    account,
    id,
    estado
) {

    const response =
        await requestConToken(
            instance,
            account,
            {
                method: "PUT",
                url: `/v1/solicitudes/${id}/estado`,
                data: {
                    estado: estado
                }
            }
        );

    return response.data;
}

// Versión 2
export async function obtenerSolicitudV2(
    instance,
    account,
    id
) {

    const response =
        await requestConToken(
            instance,
            account,
            {
                method: "GET",
                url: `/v2/solicitudes/${id}`
            }
        );

    return response.data;
}
// Categorías recibidas y persistidas por el consumidor de Solicitudes.
export async function obtenerCategoriasLocales(instance, account) {
    const response = await requestConToken(instance, account, {
        method: "GET",
        url: "/v1/solicitudes/categorias"
    });
    return response.data;
}
