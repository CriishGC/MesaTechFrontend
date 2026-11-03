import { useCallback, useEffect, useState } from "react";

import { useMsal } from "@azure/msal-react";

import {
    obtenerCategorias,
    obtenerPrioridades,
    crearCategoria,
    actualizarCategoria,
    eliminarCategoria,
    crearPrioridad,
    actualizarPrioridad,
    eliminarPrioridad
} from "../services/catalogoService";


function CatalogoPage() {

    const { instance, accounts } = useMsal();

    const account =
        accounts.length > 0
            ? accounts[0]
            : null;

    const [categorias, setCategorias] = useState([]);

    const [prioridades, setPrioridades] = useState([]);

    const [cargando, setCargando] = useState(true);

    const [error, setError] = useState("");

    const [mensaje, setMensaje] = useState("");


    const [modalAbierto, setModalAbierto] = useState(false);

    const [tipoFormulario, setTipoFormulario] = useState("categoria");

    const [modoFormulario, setModoFormulario] = useState("crear");

    const [idEditando, setIdEditando] = useState(null);

    const [guardando, setGuardando] = useState(false);

    const [errorFormulario, setErrorFormulario] = useState("");
    const [publicacionIncierta, setPublicacionIncierta] = useState(false);

    const [formulario, setFormulario] =
        useState({
            valorPrincipal: "",
            descripcion: ""
        });

    const cargarCatalogo =
        useCallback(async () => {

            if (!account) {

                setCargando(false);
                return;
            }

            setCargando(true);
            setError("");

            try {

                const [
                    categoriasResultado,
                    prioridadesResultado
                ] = await Promise.all([

                    obtenerCategorias(
                        instance,
                        account
                    ),

                    obtenerPrioridades(
                        instance,
                        account
                    )

                ]);

                setCategorias(
                    extraerArray(
                        categoriasResultado
                    )
                );

                setPrioridades(
                    extraerArray(
                        prioridadesResultado
                    )
                );

            } catch (error) {

                console.error(
                    "Error al cargar catálogo:",
                    error
                );

                setError(
                    "No fue posible cargar el catálogo."
                );

            } finally {
                setCargando(false);
            }

        }, [instance, account]);

    useEffect(() => {

        cargarCatalogo();

    }, [cargarCatalogo]);


    const abrirCrearCategoria = () => {

        setTipoFormulario("categoria");
        setModoFormulario("crear");
        setIdEditando(null);

        setFormulario({
            valorPrincipal: "",
            descripcion: ""
        });

        setErrorFormulario("");
        setPublicacionIncierta(false);
        setModalAbierto(true);
    };


    const abrirEditarCategoria = (
        categoria
    ) => {

        setTipoFormulario("categoria");
        setModoFormulario("editar");

        setIdEditando(
            categoria.id
        );

        setFormulario({
            valorPrincipal:
                categoria.nombre || "",

            descripcion:
                categoria.descripcion || ""
        });

        setErrorFormulario("");
        setPublicacionIncierta(false);
        setModalAbierto(true);
    };

    const abrirCrearPrioridad = () => {

        setTipoFormulario("prioridad");
        setModoFormulario("crear");
        setIdEditando(null);

        setFormulario({
            valorPrincipal: "",
            descripcion: ""
        });

        setErrorFormulario("");
        setPublicacionIncierta(false);
        setModalAbierto(true);
    };

    const abrirEditarPrioridad = (
        prioridad
    ) => {

        setTipoFormulario("prioridad");
        setModoFormulario("editar");

        setIdEditando(
            prioridad.id
        );

        setFormulario({
            valorPrincipal:
                prioridad.nivel || "",

            descripcion:
                prioridad.descripcion || ""
        });

        setErrorFormulario("");
        setPublicacionIncierta(false);
        setModalAbierto(true);
    };

    const cerrarModal = () => {

        setModalAbierto(false);
        setIdEditando(null);
        setErrorFormulario("");

        setFormulario({
            valorPrincipal: "",
            descripcion: ""
        });
    };

    const manejarCambioFormulario = (
        event
    ) => {

        const {
            name,
            value
        } = event.target;

        setFormulario({
            ...formulario,
            [name]: value
        });

    };


    const guardarElemento =
        async (event) => {

            event.preventDefault();
            if (publicacionIncierta) return;

            setErrorFormulario("");
            setMensaje("");


            if (
                !formulario
                    .valorPrincipal
                    .trim()
            ) {

                setErrorFormulario(
                    tipoFormulario ===
                        "categoria"
                        ? "Debes ingresar el nombre de la categoría."
                        : "Debes ingresar el nivel de la prioridad."
                );
                return;
            }

            if (!account) {

                setErrorFormulario(
                    "No existe un usuario autenticado."
                );
                return;
            }

            setGuardando(true);

            try {

                if (
                    tipoFormulario ===
                    "categoria"
                ) {

                    const categoria = {

                        nombre:
                            formulario
                                .valorPrincipal
                                .trim(),

                        descripcion:
                            formulario
                                .descripcion
                                .trim()
                    };


                    if (
                        modoFormulario ===
                        "crear"
                    ) {

                        await crearCategoria(
                            instance,
                            account,
                            categoria
                        );

                    } else {

                        await actualizarCategoria(
                            instance,
                            account,
                            idEditando,
                            categoria
                        );
                    }

                } else {

                    const prioridad = {

                        nivel:
                            formulario
                                .valorPrincipal
                                .trim(),

                        descripcion:
                            formulario
                                .descripcion
                                .trim()

                    };


                    if (
                        modoFormulario ===
                        "crear"
                    ) {
                        await crearPrioridad(
                            instance,
                            account,
                            prioridad
                        );

                    } else {

                        await actualizarPrioridad(
                            instance,
                            account,
                            idEditando,
                            prioridad
                        );

                    }

                }

                setMensaje(
                    modoFormulario === "crear"
                        ? (tipoFormulario === "categoria"
                            ? "Categoría creada. En Nueva solicitud, actualiza las categorías disponibles hasta que aparezca."
                            : "Elemento creado correctamente.")
                        : "Elemento actualizado correctamente."
                );

                cerrarModal();

                await cargarCatalogo();


            } catch (error) {

                console.error(
                    "Error al guardar catálogo:",
                    error
                );


                const detalle = error.response?.data;
                if (tipoFormulario === "categoria" && modoFormulario === "crear" &&
                    detalle?.codigo === "PUBLICACION_NO_CONFIRMADA") {
                    setPublicacionIncierta(true);
                    setErrorFormulario(
                        `La categoría ${detalle.categoriaId} quedó guardada, pero la publicación no se confirmó. ` +
                        `Evento: ${detalle.eventId}. No repitas la creación; verifica el catálogo y el mensaje con el equipo.`
                    );
                } else if (tipoFormulario === "categoria" && modoFormulario === "crear" &&
                    detalle?.codigo === "SERVICIO_NO_DISPONIBLE") {
                    setPublicacionIncierta(true);
                    setErrorFormulario("No se pudo confirmar el resultado. Verifica si la categoría quedó guardada antes de intentar crearla nuevamente.");
                } else {
                    setErrorFormulario(detalle?.mensaje || detalle?.message || detalle?.error ||
                        "No fue posible guardar el elemento.");
                }

            } finally {

                setGuardando(false);

            }
        };


    const borrarCategoria =
        async (categoria) => {

            const confirmar =
                window.confirm(
                    `¿Eliminar la categoría "${categoria.nombre}"?`
                );

            if (!confirmar) {
                return;
            }

            try {

                await eliminarCategoria(
                    instance,
                    account,
                    categoria.id
                );

                setMensaje(
                    "Categoría eliminada correctamente."
                );

                await cargarCatalogo();

            } catch (error) {

                console.error(
                    "Error al eliminar categoría:",
                    error
                );

                setError(
                    "No fue posible eliminar la categoría."
                );

            }

        };


    const borrarPrioridad =
        async (prioridad) => {

            const confirmar =
                window.confirm(
                    `¿Eliminar la prioridad "${prioridad.nivel}"?`
                );

            if (!confirmar) {
                return;
            }


            try {

                await eliminarPrioridad(
                    instance,
                    account,
                    prioridad.id
                );

                setMensaje(
                    "Prioridad eliminada correctamente."
                );

                await cargarCatalogo();

            } catch (error) {

                console.error(
                    "Error al eliminar prioridad:",
                    error
                );

                setError(
                    "No fue posible eliminar la prioridad."
                );

            }

        };


    return (

        <div className="page-container">

            <div className="page-heading">

                <div>

                    <h1>
                        Catálogo
                    </h1>

                    <p>
                        Administra las categorías y prioridades
                        utilizadas por MesaTech Cloud.
                    </p>

                </div>

            </div>


            {mensaje && (

                <div className="success-message">
                    {mensaje}
                </div>

            )}


            {error && (

                <div className="error-message">
                    {error}
                </div>

            )}


            {cargando ? (

                <div className="table-card">

                    <div className="table-message">
                        Cargando catálogo...
                    </div>

                </div>

            ) : (

                <div className="catalog-grid">

                    <div className="catalog-card">

                        <div className="catalog-card-header">

                            <div>

                                <h2>
                                    Categorías
                                </h2>

                                <p>
                                    Tipos de solicitudes
                                    de soporte.
                                </p>

                            </div>


                            <button
                                className="primary-button"
                                onClick={
                                    abrirCrearCategoria
                                }
                            >
                                + Nueva categoría
                            </button>

                        </div>


                        <div className="table-responsive">

                            <table className="requests-table">

                                <thead>

                                    <tr>
                                        <th>ID</th>
                                        <th>Nombre</th>
                                        <th>Descripción</th>
                                        <th>Acciones</th>
                                    </tr>

                                </thead>


                                <tbody>

                                    {categorias.length === 0 ? (

                                        <tr>

                                            <td
                                                colSpan="4"
                                                className="catalog-empty"
                                            >
                                                No existen categorías.
                                            </td>

                                        </tr>

                                    ) : (

                                        categorias.map(
                                            (categoria) => (

                                                <tr
                                                    key={
                                                        categoria.id
                                                    }
                                                >

                                                    <td>
                                                        #{categoria.id}
                                                    </td>

                                                    <td className="request-title">
                                                        {categoria.nombre}
                                                    </td>

                                                    <td>
                                                        {
                                                            categoria.descripcion ||
                                                            "-"
                                                        }
                                                    </td>

                                                    <td>

                                                        <div className="action-buttons">

                                                            <button
                                                                className="details-button"
                                                                onClick={() =>
                                                                    abrirEditarCategoria(
                                                                        categoria
                                                                    )
                                                                }
                                                            >
                                                                Editar
                                                            </button>


                                                            <button
                                                                className="delete-button"
                                                                onClick={() =>
                                                                    borrarCategoria(
                                                                        categoria
                                                                    )
                                                                }
                                                            >
                                                                Eliminar
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>

                                            )
                                        )

                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="catalog-card">

                        <div className="catalog-card-header">

                            <div>

                                <h2>
                                    Prioridades
                                </h2>

                                <p>
                                    Niveles de prioridad
                                    disponibles.
                                </p>
                            </div>


                            <button
                                className="primary-button"
                                onClick={
                                    abrirCrearPrioridad
                                }
                            >
                                + Nueva prioridad
                            </button>
                        </div>


                        <div className="table-responsive">

                            <table className="requests-table">

                                <thead>

                                    <tr>
                                        <th>ID</th>
                                        <th>Nivel</th>
                                        <th>Descripción</th>
                                        <th>Acciones</th>
                                    </tr>

                                </thead>


                                <tbody>

                                    {prioridades.length === 0 ? (

                                        <tr>

                                            <td
                                                colSpan="4"
                                                className="catalog-empty"
                                            >
                                                No existen prioridades.
                                            </td>

                                        </tr>

                                    ) : (

                                        prioridades.map(
                                            (prioridad) => (

                                                <tr
                                                    key={
                                                        prioridad.id
                                                    }
                                                >

                                                    <td>
                                                        #{prioridad.id}
                                                    </td>

                                                    <td className="request-title">
                                                        {prioridad.nivel}
                                                    </td>

                                                    <td>
                                                        {
                                                            prioridad.descripcion ||
                                                            "-"
                                                        }
                                                    </td>

                                                    <td>

                                                        <div className="action-buttons">

                                                            <button
                                                                className="details-button"
                                                                onClick={() =>
                                                                    abrirEditarPrioridad(
                                                                        prioridad
                                                                    )
                                                                }
                                                            >
                                                                Editar
                                                            </button>


                                                            <button
                                                                className="delete-button"
                                                                onClick={() =>
                                                                    borrarPrioridad(
                                                                        prioridad
                                                                    )
                                                                }
                                                            >
                                                                Eliminar
                                                            </button>

                                                        </div>

                                                    </td>

                                                </tr>

                                            )
                                        )

                                    )}

                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {modalAbierto && (

                <div className="modal-overlay">¿
                    <div className="detail-modal">
                        <div className="detail-header">
                            <h2>

                                {
                                    modoFormulario ===
                                        "crear"
                                        ? "Crear"
                                        : "Editar"
                                }

                                {" "}

                                {
                                    tipoFormulario ===
                                        "categoria"
                                        ? "categoría"
                                        : "prioridad"
                                }
                            </h2>

                            <button
                                className="modal-close"
                                onClick={
                                    cerrarModal
                                }
                            >
                                ×
                            </button>
                        </div>

                        <div className="detail-content">

                            <form
                                onSubmit={
                                    guardarElemento
                                }
                            >
                                <div className="form-group">

                                    <label>

                                        {
                                            tipoFormulario ===
                                                "categoria"
                                                ? "Nombre"
                                                : "Nivel"
                                        }

                                        <span className="required">
                                            *
                                        </span>
                                    </label>

                                    <input
                                        type="text"
                                        name="valorPrincipal"
                                        value={
                                            formulario.valorPrincipal
                                        }
                                        onChange={
                                            manejarCambioFormulario
                                        }
                                        required
                                    />
                                </div>

                                <div className="form-group">

                                    <label>
                                        Descripción
                                    </label>

                                    <textarea
                                        name="descripcion"
                                        value={
                                            formulario.descripcion
                                        }
                                        onChange={
                                            manejarCambioFormulario
                                        }
                                        rows="4"
                                    />
                                </div>

                                {errorFormulario && (

                                    <div className="error-message">
                                        {errorFormulario}
                                    </div>

                                )}

                                <div className="form-actions">

                                    <button
                                        type="button"
                                        className="secondary-button"
                                        onClick={
                                            cerrarModal
                                        }
                                        disabled={
                                            guardando
                                        }
                                    >
                                        Cancelar
                                    </button>

                                    <button
                                        type="submit"
                                        className="primary-button"
                                        disabled={guardando || publicacionIncierta}
                                    >
                                        {
                                            guardando
                                                ? "Guardando..."
                                                : "Guardar"
                                        }

                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function extraerArray(resultado) {

    if (Array.isArray(resultado)) {
        return resultado;
    }

    if (Array.isArray(resultado?.data)) {
        return resultado.data;
    }
    return [];
}

export default CatalogoPage;