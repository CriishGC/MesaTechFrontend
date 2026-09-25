import { useEffect, useState } from "react";
import { useMsal } from "@azure/msal-react";

import {
    obtenerTodasSolicitudes,
    actualizarEstadoSolicitud,
    obtenerSolicitudV2
} from "../services/solicitudesService";


function TodasSolicitudesPage() {

    const { instance, accounts } =
        useMsal();


    const [solicitudes, setSolicitudes] =
        useState([]);

    const [
        solicitudSeleccionada,
        setSolicitudSeleccionada
    ] = useState(null);

    const [versionApi, setVersionApi] =
        useState("");

    const [esCerradaV2, setEsCerradaV2] =
        useState(false);

    const [cargandoDetalle, setCargandoDetalle] =
        useState(false);

    const [errorDetalle, setErrorDetalle] =
        useState("");

    const [
        solicitudCambioEstado,
        setSolicitudCambioEstado
    ] = useState(null);


    const [nuevoEstado, setNuevoEstado] =
        useState("");

    const [cargando, setCargando] =
        useState(true);

    const [
        actualizandoEstado,
        setActualizandoEstado
    ] = useState(false);

    const [error, setError] =
        useState("");

    const [errorEstado, setErrorEstado] =
        useState("");


    const [busqueda, setBusqueda] =
        useState("");

    const [estadoFiltro, setEstadoFiltro] =
        useState("todos");

    const [
        prioridadFiltro,
        setPrioridadFiltro
    ] = useState("todas");


    useEffect(() => {

        const cargarSolicitudes =
            async () => {

                if (
                    accounts.length === 0
                ) {

                    setCargando(false);
                    return;

                }


                setCargando(true);
                setError("");


                try {

                    const resultado =
                        await obtenerTodasSolicitudes(
                            instance,
                            accounts[0]
                        );


                    console.log(
                        "Todas las solicitudes:",
                        resultado
                    );


                    if (
                        Array.isArray(
                            resultado
                        )
                    ) {

                        setSolicitudes(
                            resultado
                        );

                    } else {

                        setSolicitudes(
                            Array.isArray(
                                resultado?.data
                            )
                                ? resultado.data
                                : []
                        );

                    }


                } catch (error) {

                    console.error(
                        "Error al obtener todas las solicitudes:",
                        error
                    );


                    setError(
                        "No fue posible cargar las solicitudes."
                    );


                    setSolicitudes([]);


                } finally {

                    setCargando(false);

                }

            };


        cargarSolicitudes();

    }, [instance, accounts]);


    const solicitudesFiltradas =
        solicitudes.filter(
            (solicitud) => {

                const textoBusqueda =
                    busqueda
                        .trim()
                        .toLowerCase();


                const prioridad =
                    obtenerPrioridad(
                        solicitud.prioridad
                    );


                const solicitante =
                    obtenerSolicitante(
                        solicitud
                    );


                const coincideBusqueda =
                    !textoBusqueda ||

                    String(
                        solicitud.id || ""
                    )
                        .toLowerCase()
                        .includes(
                            textoBusqueda
                        ) ||

                    String(
                        solicitud.titulo || ""
                    )
                        .toLowerCase()
                        .includes(
                            textoBusqueda
                        ) ||

                    solicitante
                        .toLowerCase()
                        .includes(
                            textoBusqueda
                        );


                const coincideEstado =
                    estadoFiltro ===
                    "todos" ||

                    solicitud.estado ===
                    estadoFiltro;


                const coincidePrioridad =
                    prioridadFiltro ===
                    "todas" ||

                    prioridad
                        .toLowerCase() ===
                    prioridadFiltro
                        .toLowerCase();


                return (
                    coincideBusqueda &&
                    coincideEstado &&
                    coincidePrioridad
                );

            }
        );


    const abrirCambioEstado = (
        solicitud
    ) => {

        setSolicitudCambioEstado(
            solicitud
        );

        setNuevoEstado("");
        setErrorEstado("");

    };


    const cerrarCambioEstado = () => {

        setSolicitudCambioEstado(
            null
        );

        setNuevoEstado("");
        setErrorEstado("");

    };


    const manejarCambioEstado =
        async () => {

            if (!nuevoEstado) {

                setErrorEstado(
                    "Debes seleccionar un nuevo estado."
                );

                return;

            }


            if (
                accounts.length === 0
            ) {

                setErrorEstado(
                    "No existe un usuario autenticado."
                );

                return;

            }


            setActualizandoEstado(true);
            setErrorEstado("");


            try {

                await actualizarEstadoSolicitud(
                    instance,
                    accounts[0],
                    solicitudCambioEstado.id,
                    nuevoEstado
                );


                setSolicitudes(
                    solicitudes.map(
                        (solicitud) => {

                            if (
                                solicitud.id ===
                                solicitudCambioEstado.id
                            ) {

                                return {
                                    ...solicitud,
                                    estado:
                                        nuevoEstado
                                };

                            }

                            return solicitud;

                        }
                    )
                );


                if (
                    solicitudSeleccionada?.id ===
                    solicitudCambioEstado.id
                ) {

                    setSolicitudSeleccionada({
                        ...solicitudSeleccionada,
                        estado:
                            nuevoEstado
                    });

                }


                cerrarCambioEstado();


            } catch (error) {

                console.error(
                    "Error al actualizar estado:",
                    error
                );


                setErrorEstado(
                    error.response?.data?.message ||
                    error.response?.data?.error ||
                    "No fue posible actualizar el estado."
                );


            } finally {

                setActualizandoEstado(false);

            }

        };


    return (

        <div className="page-container">

            <div className="page-heading">

                <div>

                    <h1>
                        Todas las solicitudes
                    </h1>

                    <p>
                        Consulta y gestiona las solicitudes
                        registradas en MesaTech Cloud.
                    </p>

                </div>

            </div>


            <div className="filters-card">

                <div className="search-container">

                    <span className="search-icon">
                        ⌕
                    </span>


                    <input
                        type="text"
                        value={busqueda}
                        onChange={(event) =>
                            setBusqueda(
                                event.target.value
                            )
                        }
                        placeholder="Buscar por título, solicitante o ID..."
                    />

                </div>


                {/* Estados de solicitud */}

                <select
                    value={estadoFiltro}
                    onChange={(event) =>
                        setEstadoFiltro(
                            event.target.value
                        )
                    }
                >

                    <option value="todos">
                        Todos los estados
                    </option>

                    <option value="CREADA">
                        CREADA
                    </option>

                    <option value="ASIGNADA">
                        ASIGNADA
                    </option>

                    <option value="EN_PROCESO">
                        EN_PROCESO
                    </option>

                    <option value="RESUELTA">
                        RESUELTA
                    </option>

                    <option value="CERRADA">
                        CERRADA
                    </option>

                    <option value="CANCELADA">
                        CANCELADA
                    </option>

                </select>


                {/* Prioridades de solicitud */}

                <select
                    value={
                        prioridadFiltro
                    }
                    onChange={(event) =>
                        setPrioridadFiltro(
                            event.target.value
                        )
                    }
                >

                    <option value="todas">
                        Todas las prioridades
                    </option>

                    <option value="Alta">
                        Alta
                    </option>

                    <option value="Media">
                        Media
                    </option>

                    <option value="Baja">
                        Baja
                    </option>

                </select>

            </div>


            {/* Condicional, tiene o no solicitudes */}

            <div className="table-card">

                {cargando ? (

                    <div className="table-message">
                        Cargando solicitudes...
                    </div>

                ) : error ? (

                    <div className="error-state">

                        <h3>
                            No pudimos cargar las solicitudes
                        </h3>

                        <p>
                            {error}
                        </p>

                    </div>

                ) : solicitudes.length === 0 ? (

                    <div className="empty-state">

                        <div className="empty-icon">
                            ☁
                        </div>

                        <h3>
                            No existen solicitudes
                        </h3>

                        <p>
                            Cuando existan solicitudes
                            aparecerán en esta sección.
                        </p>

                    </div>

                ) : solicitudesFiltradas.length === 0 ? (

                    <div className="empty-state">

                        <h3>
                            No hay resultados
                        </h3>

                        <p>
                            No existen solicitudes que coincidan
                            con los filtros seleccionados.
                        </p>

                    </div>

                ) : (

                    // Si tiene, se crea esta tabla

                    <div className="table-responsive">

                        <table className="requests-table">

                            <thead>

                                <tr>
                                    <th>ID</th>
                                    <th>Título</th>
                                    <th>Solicitante</th>
                                    <th>Categoría</th>
                                    <th>Prioridad</th>
                                    <th>Estado</th>
                                    <th>Fecha de creación</th>
                                    <th>Acciones</th>
                                </tr>

                            </thead>


                            <tbody>

                                {solicitudesFiltradas.map(
                                    (solicitud) => (

                                        <tr
                                            key={
                                                solicitud.id
                                            }
                                        >

                                            <td>
                                                #{solicitud.id}
                                            </td>


                                            <td className="request-title">
                                                {solicitud.titulo}
                                            </td>


                                            <td>
                                                {obtenerSolicitante(
                                                    solicitud
                                                )}
                                            </td>


                                            <td>
                                                {obtenerCategoria(
                                                    solicitud.categoria
                                                )}
                                            </td>


                                            <td>

                                                <PrioridadBadge
                                                    prioridad={
                                                        obtenerPrioridad(
                                                            solicitud.prioridad
                                                        )
                                                    }
                                                />

                                            </td>


                                            <td>

                                                <EstadoBadge
                                                    estado={
                                                        solicitud.estado
                                                    }
                                                />

                                            </td>


                                            <td>

                                                {formatearFecha(
                                                    solicitud.fechaCreacion
                                                )}

                                            </td>


                                            <td>

                                                <div className="action-buttons">

                                                    <button
                                                        className="details-button"
                                                        onClick={() =>
                                                            setSolicitudSeleccionada(
                                                                solicitud
                                                            )
                                                        }
                                                    >
                                                        Ver detalle
                                                    </button>


                                                    <button
                                                        className="status-button"
                                                        onClick={() =>
                                                            abrirCambioEstado(
                                                                solicitud
                                                            )
                                                        }
                                                        disabled={
                                                            solicitud.estado ===
                                                            "CERRADA" ||
                                                            solicitud.estado ===
                                                            "CANCELADA"
                                                        }
                                                    >
                                                        Cambiar estado
                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    )
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal ver detalle */}
            {solicitudSeleccionada && (
                <div className="modal-overlay">
                    <div className="detail-modal">
                        <div className="detail-header">
                            <h2>
                                Solicitud #{solicitudSeleccionada.id}
                            </h2>

                            <button
                                className="modal-close"
                                onClick={() =>
                                    setSolicitudSeleccionada(
                                        null
                                    )
                                }
                            >
                                ×
                            </button>

                        </div>

                        <div className="detail-content">

                            <Detalle
                                titulo="Título"
                                valor={
                                    solicitudSeleccionada.titulo
                                }
                            />

                            <Detalle
                                titulo="Descripción"
                                valor={
                                    solicitudSeleccionada.descripcion
                                }
                            />

                            <Detalle
                                titulo="Solicitante"
                                valor={
                                    obtenerSolicitante(
                                        solicitudSeleccionada
                                    )
                                }
                            />

                            <Detalle
                                titulo="Categoría"
                                valor={
                                    obtenerCategoria(
                                        solicitudSeleccionada.categoria
                                    )
                                }
                            />

                            <Detalle
                                titulo="Prioridad"
                                valor={
                                    obtenerPrioridad(
                                        solicitudSeleccionada.prioridad
                                    )
                                }
                            />

                            <Detalle
                                titulo="Estado"
                                valor={
                                    solicitudSeleccionada.estado
                                }
                            />

                            <Detalle
                                titulo="Fecha de creación"
                                valor={
                                    formatearFecha(
                                        solicitudSeleccionada.fechaCreacion
                                    )
                                }
                            />
                        </div>
                    </div>
                </div>
            )}


            {/* Modal cambiar estado */}

            {solicitudCambioEstado && (

                <div className="modal-overlay">

                    <div className="detail-modal status-modal">

                        <div className="detail-header">

                            <h2>
                                Cambiar estado
                            </h2>

                            <button
                                className="modal-close"
                                onClick={
                                    cerrarCambioEstado
                                }
                            >
                                ×
                            </button>

                        </div>

                        <div className="detail-content">

                            <div className="status-request-info">
                                <span>
                                    Solicitud
                                </span>

                                <strong>
                                    #{solicitudCambioEstado.id}

                                    {" - "}

                                    {solicitudCambioEstado.titulo}

                                </strong>
                            </div>

                            <div className="status-request-info">

                                <span>
                                    Estado actual
                                </span>

                                <EstadoBadge
                                    estado={
                                        solicitudCambioEstado.estado
                                    }
                                />
                            </div>

                            <div className="form-group">

                                <label
                                    htmlFor="nuevoEstado"
                                >
                                    Nuevo estado
                                </label>

                                <select
                                    id="nuevoEstado"
                                    value={
                                        nuevoEstado
                                    }
                                    onChange={(event) =>
                                        setNuevoEstado(
                                            event.target.value
                                        )
                                    }
                                >
                                    <option value="">
                                        Seleccionar estado
                                    </option>

                                    {obtenerEstadosPermitidos(
                                        solicitudCambioEstado.estado
                                    ).map(
                                        (estado) => (

                                            <option
                                                key={
                                                    estado
                                                }
                                                value={
                                                    estado
                                                }
                                            >
                                                {estado}
                                            </option>

                                        )
                                    )}

                                </select>

                            </div>


                            {errorEstado && (

                                <div className="error-message">
                                    {errorEstado}
                                </div>

                            )}


                            <div className="form-actions">

                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={
                                        cerrarCambioEstado
                                    }
                                    disabled={
                                        actualizandoEstado
                                    }
                                >
                                    Cancelar
                                </button>


                                <button
                                    type="button"
                                    className="primary-button"
                                    onClick={
                                        manejarCambioEstado
                                    }
                                    disabled={
                                        actualizandoEstado ||
                                        !nuevoEstado
                                    }
                                >

                                    {
                                        actualizandoEstado
                                            ? "Actualizando..."
                                            : "Actualizar estado"
                                    }

                                </button>

                            </div>

                        </div>

                    </div>

                </div>
            )}
        </div>
    );
}

function Detalle({
    titulo,
    valor
}) {

    return (

        <div className="detail-item">

            <span>
                {titulo}
            </span>

            <strong>
                {valor || "-"}
            </strong>

        </div>
    );
}

function EstadoBadge({
    estado
}) {

    const claseEstado =
        estado
            ?.toLowerCase()
            .replaceAll(
                "_",
                "-"
            );


    return (
        <span
            className={
                `status-badge status-${claseEstado}`
            }
        >
            {estado}
        </span>
    );
}

function PrioridadBadge({
    prioridad
}) {

    const clase =
        prioridad
            ?.toLowerCase();

    return (

        <span
            className={
                `priority-badge priority-${clase}`
            }
        >
            {prioridad}
        </span>
    );
}

function obtenerCategoria(
    categoria
) {

    if (!categoria) {
        return "-";
    }

    if (
        typeof categoria ===
        "string"
    ) {

        return categoria;
    }

    return (
        categoria.nombre ||
        "-"
    );
}

function obtenerPrioridad(
    prioridad
) {

    if (!prioridad) {
        return "-";
    }

    if (
        typeof prioridad ===
        "string"
    ) {

        return prioridad;

    }

    return (
        prioridad.nivel ||
        "-"
    );

}

function obtenerSolicitante(
    solicitud
) {

    const solicitante =
        solicitud.usuarioSolicitante ||
        solicitud.solicitante ||
        solicitud.usuario;

    if (!solicitante) {
        return "-";
    }

    if (
        typeof solicitante ===
        "string"
    ) {

        return solicitante;
    }

    return (
        solicitante.correo ||
        solicitante.email ||
        solicitante.username ||
        solicitante.nombre ||
        "-"
    );
}

// Estados disponibles según el estado actual
function obtenerEstadosPermitidos(
    estadoActual
) {

    switch (estadoActual) {

        case "CREADA":

            return [
                "ASIGNADA",
                "CANCELADA"
            ];

        case "ASIGNADA":

            return [
                "EN_PROCESO",
                "CANCELADA"
            ];

        case "EN_PROCESO":

            return [
                "RESUELTA",
                "CANCELADA"
            ];

        case "RESUELTA":

            return [
                "CERRADA"
            ];

        case "CERRADA":
        case "CANCELADA":

            return [];

        default:

            return [];
    }
}

// Formato fecha
function formatearFecha(fecha) {

    if (!fecha) {
        return "-";
    }

    const fechaObjeto =
        new Date(fecha);


    if (
        Number.isNaN(
            fechaObjeto.getTime()
        )
    ) {

        return fecha;

    }

    return fechaObjeto.toLocaleString(
        "es-CL",
        {
            dateStyle: "short",
            timeStyle: "short"
        }
    );

}

export default TodasSolicitudesPage;