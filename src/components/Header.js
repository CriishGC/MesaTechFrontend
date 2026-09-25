export function Header({ usuario, rol, onLogout }) {

    const obtenerIniciales = () => {

        if (!usuario?.name) {
            return "U";
        }

        const palabras = usuario.name.trim().split(" ");
        if (palabras.length === 1) {
            return palabras[0][0].toUpperCase();
        }

        return (
            palabras[0][0] +
            palabras[1][0]
        ).toUpperCase();
    };

    return (
        <header className="main-header">

            <div className="header-spacer"></div>
            <div className="header-user">

                <div className="user-avatar">
                    {obtenerIniciales()}
                </div>

                <div className="user-information">
                    <span className="user-name">
                        {usuario?.name || "Usuario"}
                    </span>

                    <span className="user-email">
                        {usuario?.username}
                    </span>
                </div>

                <span className={`role-badge role-${rol.toLowerCase()}`}>
                    {rol}
                </span>
                <button
                    className="header-logout"
                    onClick={onLogout}
                    title="Cerrar sesión"
                >
                    Salir
                </button>
            </div>
        </header>
    );
}

export default Header;