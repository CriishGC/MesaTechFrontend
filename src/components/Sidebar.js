// podrán todos ver el catálogo?s
// usuario = mis solicitudes, crear solicitud (ya no sé si puede ver catalogo realmente)
// operador = crea solicitud, ver sus solicitudes, ver todas las solis, cambia estado de las mismas
// Admin = crea solicitud, ver sus solicitudes, ver todas las solis, cambia estado de las mismas, gestiona catálogo

export function Sidebar({
    vistaActual,
    onNavigate,
    rol
}) {

    const esCliente = rol === "Cliente";
    const esOperador = rol === "Operador";
    const esAdmin = rol === "Administrador";

    const puedeVerTodas =
        esOperador || esAdmin;

    const puedeGestionarCatalogo =
        esAdmin;

    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <div className="sidebar-cloud">
                    ☁
                </div>
                <div className="sidebar-logo-text">
                    <span>MesaTech</span>
                    <strong>Cloud</strong>
                </div>
            </div>

            <nav className="sidebar-nav">

                <button
                    className={
                        vistaActual === "inicio"
                            ? "sidebar-item active"
                            : "sidebar-item"
                    }
                    onClick={() => onNavigate("inicio")}
                >
                    <span className="menu-icon">
                        ⌂
                    </span>

                    Inicio
                </button>

                <div className="sidebar-section-title">
                    Solicitudes
                </div>

                <button
                    className={
                        vistaActual === "mis-solicitudes"
                            ? "sidebar-item active"
                            : "sidebar-item"
                    }
                    onClick={() =>
                        onNavigate("mis-solicitudes")
                    }
                >
                    <span className="menu-icon">
                        ▤
                    </span>

                    Mis solicitudes
                </button>

                <button
                    className={
                        vistaActual === "nueva-solicitud"
                            ? "sidebar-item active"
                            : "sidebar-item"
                    }
                    onClick={() =>
                        onNavigate("nueva-solicitud")
                    }
                >
                    <span className="menu-icon">
                        ＋
                    </span>

                    Nueva solicitud
                </button>

                {puedeVerTodas && (

                    <button
                        className={
                            vistaActual === "todas-solicitudes"
                                ? "sidebar-item active"
                                : "sidebar-item"
                        }
                        onClick={() =>
                            onNavigate("todas-solicitudes")
                        }
                    >
                        <span className="menu-icon">
                            ☷
                        </span>
                        Todas las solicitudes
                    </button>
                )}

                {puedeGestionarCatalogo && (
                    <>
                        <div className="sidebar-section-title">
                            Administración
                        </div>

                        <button
                            className={
                                vistaActual === "catalogo"
                                    ? "sidebar-item active"
                                    : "sidebar-item"
                            }
                            onClick={() =>
                                onNavigate("catalogo")
                            }
                        >
                            <span className="menu-icon">
                                ▦
                            </span>
                            Catálogo
                        </button>
                    </>
                )}
            </nav>

            <div className="sidebar-footer">

                <div className="sidebar-security">

                    <span>
                        🔒
                    </span>

                    <div>
                        <strong>
                            Sesión segura
                        </strong>

                        <small>
                            Microsoft Entra ID
                        </small>
                    </div>
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;