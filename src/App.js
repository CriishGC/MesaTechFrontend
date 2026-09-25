import './App.css';
import './styles/dashboard.css';
import {
  AuthenticatedTemplate,
  UnauthenticatedTemplate,
  useMsal
} from '@azure/msal-react';
import Layout from './components/Layout';
import { useState } from 'react';

// No me deja poner la ruta completaa T-T
import LoginPage from './pages/LoginPage';
import MisSolicitudesPage from './pages/MisSolicitudes';
import NuevaSolicitudPage from './pages/NuevaSolicitud';


function App() {

  const { instance, accounts } = useMsal();

  const [vistaActual, setVistaActual] =
    useState("mis-solicitudes");

  const cerrarSesion = () => {
    instance.logoutRedirect();
  };

  // ------------ ROL ------------
  const obtenerRol = () => {
    if (accounts.length === 0) {
      return "Cliente";
    }

    const roles =
      accounts[0]?.idTokenClaims?.roles || [];


    if (roles.includes("ROL_ADMIN")) {
      return "Administrador";
    }


    if (roles.includes("ROL_OPERADOR")) {
      return "Operador";
    }


    if (roles.includes("ROL_CLIENTE")) {
      return "Cliente";
    }

    return "Cliente";
  }


  // ------------ VISTAS ------------
  const renderizarVista = () => {

    switch (vistaActual) {

      case "mis-solicitudes":
        return (
          <MisSolicitudesPage
            onNuevaSolicitud={() =>
              setVistaActual(
                "nueva-solicitud"
              )
            }
          />
        );

      case "nueva-solicitud":

        return (
          <NuevaSolicitudPage

            onCancelar={() =>
              setVistaActual(
                "mis-solicitudes"
              )
            }

            onSolicitudCreada={() =>
              setVistaActual(
                "mis-solicitudes"
              )
            }
          />
        );

      case "todas-solicitudes":
        return (
          <div className="page-container">
            <div className="page-heading">
              <div>
                <h1>
                  Todas las solicitudes
                </h1>
                <p>
                  vale x 1 vista de admin y operador
                </p>
              </div>
            </div>
          </div>
        );

      case "catalogo":
        return (

          <div className="page-container">
            <div className="page-heading">
              <div>
                <h1>
                  Catálogo
                </h1>
                <p>
                  Administración de categorías
                  y prioridades.
                </p>
              </div>
            </div>
          </div>
        );


      case "inicio":
        return (

          <div className="page-container">
            <div className="page-heading">
              <div>
                <h1>
                  MesaTech Cloud
                </h1>
                <p>
                  Plataforma de gestión
                  de soporte tecnológico.
                </p>
              </div>
            </div>
          </div>
        );

      default:

        return null;
    }

  };

  return (
    <>
      {/* No autenticado */}
      <UnauthenticatedTemplate>
        <LoginPage />
      </UnauthenticatedTemplate>

      <AuthenticatedTemplate>
        {accounts.length > 0 && (

          <Layout
            usuario={accounts[0]}
            rol={obtenerRol()}
            vistaActual={vistaActual}
            onNavigate={setVistaActual}
            onLogout={cerrarSesion}
          >
            {renderizarVista()}
          </Layout>

        )}

      </AuthenticatedTemplate>

    </>
  );
}

export default App;