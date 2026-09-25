export const msalConfig = {
    auth: {
        clientId: "a8e89fa3-198a-4799-94c9-1ed15f32f248",

        authority:
            "https://login.microsoftonline.com/79581a2c-2540-462e-b342-1e3bc0921737",

        redirectUri: "http://localhost:3000/"
    },

    cache: {
        cacheLocation: "sessionStorage"
    }
};

export const loginRequest = {
    scopes: ["openid", "profile", "email"]
};

export const apiRequest = {
    scopes: [
        "api://a8e89fa3-198a-4799-94c9-1ed15f32f248/accesos_usuarios"
    ]
};