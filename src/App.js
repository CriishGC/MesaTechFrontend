import "./App.css";
import "./styles/dashboard.css";

import {
  AuthenticatedTemplate,
  UnauthenticatedTemplate,
  useMsal
} from "@azure/msal-react";
import { useState } from "react";

import LoginPage from "./pages/LoginPage";
import MisSolicitudesPage from "./pages/MisSolicitudes";
import NuevaSolicitudPage from "./pages/NuevaSolicitud";
import TodasSolicitudesPage from "./pages/AllSolicitudes";
import CatalogoPage from "./pages/Catalogo";

import Layout from "./components/Layout";

function App() {

  const {
    instance,
    accounts
  } = useMsal();

  const [vistaActual, setVistaActual] =
    useState(
      "mis-solicitudes"
    );

  const usuario =
    accounts.length > 0
      ? accounts[0]
      : null;

  const rol =
    obtenerRol(
      usuario
    );

  const cerrarSesion = () => {
    instance.logoutRedirect();
  };

  const renderizarVista = () => {
    switch (vistaActual) {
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


            <div className="request-form-card">

              <h2>
                Bienvenido
              </h2>

              <p>
                {
                  usuario?.name ||
                  "Usuario"
                }
              </p>

              <p>
                Puedes utilizar el menú
                lateral para gestionar
                las solicitudes disponibles
                para tu rol.
              </p>

            </div>

          </div>

        );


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

        if (
          rol !== "Operador" &&
          rol !== "Administrador"
        ) {

          return (
            <NoAutorizado />
          );

        }


        return (
          <TodasSolicitudesPage />
        );


      case "catalogo":

        if (
          rol !==
          "Administrador"
        ) {

          return (
            <NoAutorizado />
          );

        }


        return (
          <CatalogoPage />
        );


      default:

        return (

          <MisSolicitudesPage

            onNuevaSolicitud={() =>
              setVistaActual(
                "nueva-solicitud"
              )
            }

          />

        );

    }

  };


  return (

    <>

      <UnauthenticatedTemplate>

        <LoginPage />

      </UnauthenticatedTemplate>


      <AuthenticatedTemplate>

        {usuario && (

          <Layout

            usuario={
              usuario
            }

            rol={
              rol
            }

            vistaActual={
              vistaActual
            }

            onNavigate={
              setVistaActual
            }

            onLogout={
              cerrarSesion
            }

          >

            {
              renderizarVista()
            }

          </Layout>

        )}

      </AuthenticatedTemplate>

    </>

  );

}


function obtenerRol(
  usuario
) {

  const roles =
    usuario
      ?.idTokenClaims
      ?.roles ||
    [];


  if (
    roles.includes(
      "ROL_ADMIN"
    )
  ) {

    return "Administrador";

  }


  if (
    roles.includes(
      "ROL_OPERADOR"
    )
  ) {

    return "Operador";

  }


  if (
    roles.includes(
      "ROL_CLIENTE"
    )
  ) {

    return "Cliente";

  }


  return "Cliente";

}


function NoAutorizado() {

  return (

    <div className="page-container">

      <div className="error-state">

        <h3>
          Acción no autorizada
        </h3>

        <p>
          Tu usuario no tiene permisos
          para acceder a esta sección.
        </p>

      </div>

    </div>

  );

}


export default App;