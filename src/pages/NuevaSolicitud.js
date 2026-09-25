import { useEffect, useState } from "react";
import { useMsal } from "@azure/msal-react";
import { crearSolicitud } from "../services/solicitudesService";
import { obtenerCategorias, obtenerPrioridades } from "../services/catalogoService";

function NuevaSolicitudPage({
    onCancelar,
    onSolicitudCreada
}) {

    const { instance, accounts } = useMsal();

    const [formulario, setFormulario] = useState({
        titulo: "",
        descripcion: "",
        categoria: "",
        prioridad: ""
    });

    const [enviando, setEnviando] = useState(false);

    const [error, setError] = useState("");

    const [mensaje, setMensaje] = useState("");

    const [categorias, setCategorias] = useState([]);

    const [prioridades, setPrioridades] = useState([]);

    const [cargandoCatalogo, setCargandoCatalogo] = useState(true);

    const [errorCatalogo, setErrorCatalogo] = useState("");

    useEffect(() => {

        const cargarCatalogo = async () => {

            if (accounts.length === 0) {
                return;
            }

            setCargandoCatalogo(true);
            setErrorCatalogo("");

            try {

                const [
                    categoriasResultado,
                    prioridadesResultado
                ] = await Promise.all([
                    obtenerCategorias(
                        instance,
                        accounts[0]
                    ),

                    obtenerPrioridades(
                        instance,
                        accounts[0]
                    )
                ]);

                setCategorias(
                    Array.isArray(categoriasResultado)
                        ? categoriasResultado
                        : []
                );

                setPrioridades(
                    Array.isArray(prioridadesResultado)
                        ? prioridadesResultado
                        : []
                );

            } catch (error) {
                console.error(
                    "Error al cargar catálogo:",
                    error
                );

                setErrorCatalogo(
                    "No fue posible cargar las categorías y prioridades."
                );

            } finally {
                setCargandoCatalogo(false);
            }
        };

        cargarCatalogo();
    }, [instance, accounts]);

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
                    formulario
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
                categoria: "",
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

            setError(
                error.response?.data?.message ||
                "No fue posible crear la solicitud."
            );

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

                                <label htmlFor="categoria">
                                    Categoría
                                    <span className="required">
                                        *
                                    </span>
                                </label>

                                <select
                                    id="categoria"
                                    name="categoria"
                                    value={formulario.categoria}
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
                                            key={categoria.id || categoria.nombre}
                                            value={categoria.nombre || categoria}
                                        >
                                            {categoria.nombre || categoria}
                                        </option>

                                    ))}

                                </select>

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
                                disabled={enviando}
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