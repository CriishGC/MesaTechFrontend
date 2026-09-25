import {
    useEffect,
    useState
} from "react";

import { useMsal } from "@azure/msal-react";
import { obtenerMisSolicitudes } from "../services/solicitudesService";


function MisSolicitudesPage({
    onNuevaSolicitud
}) {

    const { instance, accounts } =
        useMsal();


    const [solicitudes, setSolicitudes] =
        useState([]);

    const [
        solicitudSeleccionada,
        setSolicitudSeleccionada
    ] = useState(null);

    const [cargando, setCargando] =
        useState(true);

    const [error, setError] =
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
                        await obtenerMisSolicitudes(
                            instance,
                            accounts[0]
                        );


                    console.log(
                        "Mis solicitudes:",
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
                        "Error al obtener solicitudes:",
                        error
                    );


                    setError(
                        "No fue posible cargar tus solicitudes."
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


                const categoria =
                    obtenerCategoria(
                        solicitud.categoria
                    );


                const prioridad =
                    obtenerPrioridad(
                        solicitud.prioridad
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

                    String(
                        solicitud.descripcion || ""
                    )
                        .toLowerCase()
                        .includes(
                            textoBusqueda
                        ) ||
                    categoria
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


    return (

        <div className="page-container">

            <div className="page-heading">

                <div>

                    <h1>
                        Mis solicitudes
                    </h1>

                    <p>
                        Revisa el estado de tus solicitudes.
                    </p>

                </div>


                <button
                    className="primary-button"
                    onClick={
                        onNuevaSolicitud
                    }
                >
                    + Nueva solicitud
                </button>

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
                        placeholder="Buscar por título, descripción o ID..."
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
                            No pudimos cargar tus solicitudes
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
                            No tienes solicitudes
                        </h3>

                        <p>
                            Cuando registres una solicitud
                            de soporte aparecerá en esta sección.
                        </p>

                        <button
                            className="primary-button"
                            onClick={
                                onNuevaSolicitud
                            }
                        >
                            Crear mi primera solicitud
                        </button>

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
                                            </td>

                                        </tr>
                                    )
                                )}

                            </tbody>
                        </table>
                    </div>
                )}
            </div>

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
                                titulo="Solicitante"
                                valor={
                                    obtenerSolicitante(
                                        solicitudSeleccionada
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

// Esto es más que nada para que se vea bonito el estado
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

// Lo mismo, pero con prioridad (todas se muestran en minusc)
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

export default MisSolicitudesPage;