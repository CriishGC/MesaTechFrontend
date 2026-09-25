import { useMsal } from "@azure/msal-react";
import { loginRequest } from "../authConfig";
import "../styles/login.css";

function LoginPage() {

    const { instance } = useMsal();
    const iniciarSesion = () => {

        instance.loginRedirect(loginRequest)
            .catch((error) => {
                console.error("Error al iniciar sesión:", error);
            });

    };

    return (
        <div className="login-page">
            <div className="login-card">
                <div className="login-logo">
                    <div className="cloud-icon">
                        ☁
                    </div>
                    <div>
                        <span className="logo-mesa">
                            MesaTech
                        </span>
                        <span className="logo-cloud">
                            Cloud
                        </span>
                    </div>
                </div>

                {/* Después podríamos poner el nombre del usuario */}
                <h1>Hola!</h1>

                <p className="login-subtitle">
                    Plataforma de gestión de solicitudes
                    de soporte tecnológico
                </p>
                <button
                    className="microsoft-button"
                    onClick={iniciarSesion}
                >

                    Iniciar sesión con Microsoft
                </button>

                <div className="login-security">
                    🔒 Acceso seguro mediante Microsoft Entra ID
                </div>
            </div>
        </div>
    );
}

export default LoginPage;