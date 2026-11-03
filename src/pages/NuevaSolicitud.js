import { useCallback, useEffect, useState } from "react";
import { useMsal } from "@azure/msal-react";
import { crearSolicitud, obtenerCategoriasLocales } from "../services/solicitudesService";
import { obtenerPrioridades } from "../services/catalogoService";

function NuevaSolicitudPage({
    onCancelar,
    onSolicitudCreada
}) {

    const { instance, accounts } = useMsal();
    const account = accounts[0] || null;

    const [formulario, setFormulario] = useState({
        titulo: "",
        descripcion: "",
        categoriaId: "",
        prioridad: ""
    });

    const [enviando, setEnviando] = useState(false);

    const [error, setError] = useState("");

    const [mensaje, setMensaje] = useState("");

    const [categorias, setCategorias] = useState([]);

    const [prioridades, setPrioridades] = useState([]);

    const [cargandoCatalogo, setCargandoCatalogo] = useState(true);

    const [errorCatalogo, setErrorCatalogo] = useState("");

    const cargarCatalogo = useCallback(async () => {
        if (!account) {
            setCargandoCatalogo(false);
            return;
        }
        setCargandoCatalogo(true);
        setErrorCatalogo("");
        try {
            const [locales, niveles] = await Promise.all([
                obtenerCategoriasLocales(instance, account),
                obtenerPrioridades(instance, account)
            ]);
            const disponibles = Array.isArray(locales) ? locales : [];
            setCategorias(disponibles);
            setPrioridades(Array.isArray(niveles) ? niveles : []);
            setFormulario(actual => ({
                ...actual,
                categoriaId: disponibles.some(c => String(c.categoriaId) === String(actual.categoriaId))
                    ? actual.categoriaId : ""
            }));
        } catch {
            setCategorias([]);
            setErrorCatalogo("No fue posible consultar las categorías disponibles y prioridades. Vuelve a actualizar.");
        } finally {
            setCargandoCatalogo(false);
        }
    }, [instance, account]);

    useEffect(() => {
        cargarCatalogo();
    }, [cargarCatalogo]);

    const manejarCambio = (event) => {

        const { name, value } = event.target;

        setFormulario({
            ...formulario,
            [name]: value
        });
    };


    const manejarEnvio = async (event) => {

        event.preventDefault();

        setError("");
        setMensaje("");
        setEnviando(true);

        try {

            if (accounts.length === 0) {

                throw new Error(
                    "No existe un usuario autenticado."
                );

            }

            const solicitudCreada =
                await crearSolicitud(
                    instance,
                    accounts[0],
                    { ...formulario, categoriaId: Number(formulario.categoriaId) }
                );

            console.log(
                "Solicitud creada:",
                solicitudCreada
            );

            setMensaje(
                "Solicitud creada correctamente."
            );

            // Limpiamos formulario
            setFormulario({
                titulo: "",
                descripcion: "",
                categoriaId: "",
                prioridad: ""
            });


            if (onSolicitudCreada) {

                setTimeout(() => {
                    onSolicitudCreada();
                }, 700);

            }

        } catch (error) {

            console.error(
                "Error al crear solicitud:",
                error
            );

            if (error.response?.status === 409) {
                setError("La categoría todavía no está disponible en Solicitudes. Actualiza las categorías y vuelve a seleccionarla cuando aparezca.");
                await cargarCatalogo();
            } else {
                setError(error.response?.data?.mensaje || error.response?.data?.message ||
                    "No fue posible crear la solicitud.");
            }

        } finally {

            setEnviando(false);
        }
    };

    return (

        <div className="page-container">

            <div className="page-heading">

                <div>

                    <h1>
                        Nueva solicitud
                    </h1>

                    <p>
                        Registra una nueva solicitud
                        de soporte tecnológico.
                    </p>

                </div>

            </div>


            <div className="new-request-layout">

                {/* FORMULARIO */}

                <div className="request-form-card">

                    <form onSubmit={manejarEnvio}>

                        <div className="form-group">

                            <label htmlFor="titulo">
                                Título
                                <span className="required">
                                    *
                                </span>
                            </label>

                            <input
                                id="titulo"
                                name="titulo"
                                type="text"
                                value={formulario.titulo}
                                onChange={manejarCambio}
                                placeholder="Ej: Problema con acceso a Outlook"
                                required
                            />

                        </div>


                        <div className="form-group">

                            <label htmlFor="descripcion">
                                Descripción
                                <span className="required">
                                    *
                                </span>
                            </label>

                            <textarea
                                id="descripcion"
                                name="descripcion"
                                value={formulario.descripcion}
                                onChange={manejarCambio}
                                placeholder="Describe el problema con el mayor detalle posible..."
                                rows="6"
                                required
                            />

                            <small className="field-help">
                                Describe qué ocurre y cuándo comenzó
                                el problema.
                            </small>

                        </div>


                        <div className="form-row">

                            <div className="form-group">

                                <label htmlFor="categoriaId">
                                    Categoría
                                    <span className="required">
                                        *
                                    </span>
                                </label>

                                <select
                                    id="categoriaId"
                                    name="categoriaId"
                                    value={formulario.categoriaId}
                                    onChange={manejarCambio}
                                    disabled={cargandoCatalogo}
                                    required
                                >

                                    <option value="">
                                        {cargandoCatalogo
                                            ? "Cargando categorías..."
                                            : "Seleccionar categoría"
                                        }
                                    </option>

                                    {categorias.map((categoria) => (

                                        <option
                                            key={categoria.categoriaId}
                                            value={categoria.categoriaId}
                                        >
                                            {categoria.nombre}
                                        </option>

                                    ))}

                                </select>
                                <p className="field-help">
                                    Solo se muestran categorías que Solicitudes ya recibió.
                                    Si acabas de crear una, actualiza hasta que aparezca.
                                </p>
                                <button type="button" className="secondary-button"
                                    onClick={cargarCatalogo} disabled={cargandoCatalogo || enviando}>
                                    Actualizar categorías disponibles
                                </button>
                                {!cargandoCatalogo && !errorCatalogo && categorias.length === 0 && (
                                    <p role="status">Aún no hay categorías disponibles en Solicitudes.</p>
                                )}

                            </div>


                            <div className="form-group">

                                <label htmlFor="prioridad">
                                    Prioridad
                                    <span className="required">
                                        *
                                    </span>
                                </label>

                                <select
                                    id="prioridad"
                                    name="prioridad"
                                    value={formulario.prioridad}
                                    onChange={manejarCambio}
                                    disabled={cargandoCatalogo}
                                    required
                                >

                                    <option value="">
                                        {cargandoCatalogo
                                            ? "Cargando prioridades..."
                                            : "Seleccionar prioridad"
                                        }
                                    </option>

                                    {prioridades.map((prioridad) => (

                                        <option
                                            key={prioridad.id}
                                            value={prioridad.nivel}
                                        >
                                            {prioridad.nivel}
                                        </option>
                                    ))}

                                </select>
                            </div>
                        </div>

                        {errorCatalogo && (

                            <div className="error-message">
                                {errorCatalogo}
                            </div>

                        )}

                        <div className="form-information">

                            <span className="info-icon">
                                i
                            </span>

                            <div>

                                <strong>
                                    Antes de enviar
                                </strong>

                                <p>
                                    La solicitud se registrará
                                    inicialmente con estado CREADA.
                                </p>

                            </div>

                        </div>

                        {/* Mesaje */}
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

                        {/* Botones */}
                        <div className="form-actions">

                            <button
                                type="button"
                                className="secondary-button"
                                onClick={onCancelar}
                            >
                                Cancelar
                            </button>

                            <button
                                type="submit"
                                className="primary-button"
                                disabled={enviando || cargandoCatalogo || !!errorCatalogo || categorias.length === 0}
                            >
                                {enviando
                                    ? "Creando..."
                                    : "Crear solicitud"
                                }
                            </button>

                        </div>

                    </form>

                </div>


                {/* FLUJO DE ESTADOS */}

                <div className="status-flow-card">

                    <h3>
                        Flujo de la solicitud
                    </h3>

                    <p className="status-flow-description">
                        Estados por los que puede pasar
                        una solicitud de soporte.
                    </p>


                    <div className="status-flow">

                        <EstadoFlujo
                            numero="1"
                            titulo="CREADA"
                            descripcion="Solicitud registrada."
                        />

                        <EstadoFlujo
                            numero="2"
                            titulo="ASIGNADA"
                            descripcion="Asignada para atención."
                        />

                        <EstadoFlujo
                            numero="3"
                            titulo="EN_PROCESO"
                            descripcion="Atención en curso."
                        />

                        <EstadoFlujo
                            numero="4"
                            titulo="RESUELTA"
                            descripcion="Problema solucionado."
                        />

                        <EstadoFlujo
                            numero="5"
                            titulo="CERRADA"
                            descripcion="Solicitud finalizada."
                            ultimo
                        />

                    </div>


                    <div className="cancelled-state">

                        <span>
                            ×
                        </span>

                        <div>

                            <strong>
                                CANCELADA
                            </strong>

                            <p>
                                La solicitud también puede
                                cancelarse cuando corresponda.
                            </p>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}


function EstadoFlujo({
    numero,
    titulo,
    descripcion,
    ultimo = false
}) {

    return (

        <div className="flow-step">
            <div className="flow-marker">
                <div className="flow-number">
                    {numero}
                </div>

                {!ultimo && (
                    <div className="flow-line"></div>
                )}
            </div>

            <div className="flow-content">

                <strong>
                    {titulo}
                </strong>

                <span>
                    {descripcion}
                </span>
            </div>
        </div>
    );
}


export default NuevaSolicitudPage;