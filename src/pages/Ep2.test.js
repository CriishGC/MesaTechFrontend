import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import NuevaSolicitud from "./NuevaSolicitud";
import Catalogo from "./Catalogo";
import { crearSolicitud, obtenerCategoriasLocales } from "../services/solicitudesService";
import { crearCategoria, obtenerCategorias, obtenerPrioridades } from "../services/catalogoService";

const mockAccount = {};
const mockInstance = {};
jest.mock("@azure/msal-react", () => ({
    useMsal: () => ({ instance: mockInstance, accounts: [mockAccount] })
}));
jest.mock("../services/solicitudesService", () => ({
    crearSolicitud: jest.fn(), obtenerCategoriasLocales: jest.fn()
}));
jest.mock("../services/catalogoService", () => ({
    crearCategoria: jest.fn(), obtenerCategorias: jest.fn(), obtenerPrioridades: jest.fn()
}));

beforeEach(() => {
    jest.clearAllMocks();
    obtenerCategoriasLocales.mockResolvedValue([{ categoriaId: 81, nombre: "Redes recibida" }]);
    obtenerCategorias.mockResolvedValue([]);
    obtenerPrioridades.mockResolvedValue([{ id: 1, nivel: "ALTA" }]);
    crearSolicitud.mockResolvedValue({ id: 1 });
    jest.spyOn(console, "log").mockImplementation(() => {});
    jest.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

async function completarSolicitud() {
    await screen.findByRole("option", { name: "Redes recibida" });
    fireEvent.change(screen.getByLabelText(/Título/), { target: { value: "Sin red" } });
    fireEvent.change(screen.getByLabelText(/Descripción/), { target: { value: "No hay conexión" } });
    fireEvent.change(screen.getByLabelText(/Categoría/), { target: { value: "81" } });
    fireEvent.change(screen.getByLabelText(/Prioridad/), { target: { value: "ALTA" } });
    fireEvent.click(screen.getByRole("button", { name: "Crear solicitud" }));
}

test("crea con la categoría local conservando el identificador de origen", async () => {
    render(<NuevaSolicitud />);
    await completarSolicitud();
    await waitFor(() => expect(crearSolicitud).toHaveBeenCalledWith(mockInstance, mockAccount, {
        titulo: "Sin red", descripcion: "No hay conexión", categoriaId: 81, prioridad: "ALTA"
    }));
});

test("una categoría pendiente no habilita el envío y aparece al actualizar", async () => {
    obtenerCategoriasLocales.mockResolvedValueOnce([]);
    render(<NuevaSolicitud />);
    await screen.findByText("Aún no hay categorías disponibles en Solicitudes.");
    expect(screen.getByRole("button", { name: "Crear solicitud" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Actualizar categorías disponibles" }));
    await screen.findByRole("option", { name: "Redes recibida" });
    expect(obtenerCategoriasLocales).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("button", { name: "Crear solicitud" })).toBeEnabled();
});

test("un 409 informa y vuelve a consultar las categorías locales", async () => {
    crearSolicitud.mockRejectedValueOnce({ response: { status: 409 } });
    render(<NuevaSolicitud />);
    await completarSolicitud();
    await screen.findByText(/La categoría todavía no está disponible en Solicitudes/);
    await waitFor(() => expect(obtenerCategoriasLocales).toHaveBeenCalledTimes(2));
});

test("publicación no confirmada informa el guardado y evita repetir el POST", async () => {
    crearCategoria.mockRejectedValueOnce({ response: { status: 503, data: {
        codigo: "PUBLICACION_NO_CONFIRMADA", categoriaGuardada: true,
        categoriaId: 81, eventId: "evento-prueba"
    } } });
    render(<Catalogo />);
    fireEvent.click(await screen.findByRole("button", { name: /Nueva categoría/ }));
    fireEvent.change(screen.getAllByRole("textbox")[0], { target: { value: "Redes" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await screen.findByText(/La categoría 81 quedó guardada/);
    expect(screen.getByText(/Evento: evento-prueba/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Guardar" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(crearCategoria).toHaveBeenCalledTimes(1);
});
