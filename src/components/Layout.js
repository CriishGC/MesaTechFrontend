//import Sidebar from "./components/Sidebar";
import Header from "./Header";
import Sidebar from "./Sidebar.js";

export function Layout({
    children,
    usuario,
    rol,
    vistaActual,
    onNavigate,
    onLogout
}) {

    return (
        <div className="app-layout">
            <Sidebar
                vistaActual={vistaActual}
                onNavigate={onNavigate}
                rol={rol}
            />

            <div className="main-area">
                <Header
                    usuario={usuario}
                    rol={rol}
                    onLogout={onLogout}
                />

                <main className="main-content">

                    {children}

                </main>
            </div>
        </div>
    );
}

export default Layout;