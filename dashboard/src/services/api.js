import axios from "axios";

// Cliente único de Axios: todas las pantallas piden datos a través de él.
// La URL se puede cambiar con VITE_API_URL sin tocar el código.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3000/api",
});

// Si hay un JWT guardado, se envía en las peticiones. La API del Sprint 6 lo exige
// para crear, editar y eliminar productos (las lecturas son públicas).
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

/**
 * Convierte cualquier error de Axios en un texto legible para mostrar en pantalla.
 * @param {unknown} error - Error capturado en un catch.
 * @returns {string} Mensaje para el usuario.
 */
export function getErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return "No se pudo conectar con la API. Revisa que Express esté levantado en el puerto 3000.";
    }

    if (error.response.status === 401) {
      return "La API exige un token de administrador para esta operación (401).";
    }

    return error.response.data?.error ?? `Error ${error.response.status} en la API.`;
  }

  return "Ocurrió un error inesperado.";
}

export const getStats = () => api.get("/stats").then((res) => res.data);

export const getProducts = () => api.get("/products").then((res) => res.data);
export const getProduct = (id) => api.get(`/products/${id}`).then((res) => res.data);
export const createProduct = (data) => api.post("/products", data).then((res) => res.data);
export const updateProduct = (id, data) => api.put(`/products/${id}`, data).then((res) => res.data);
export const deleteProduct = (id) => api.delete(`/products/${id}`);

export const getCategories = () => api.get("/categories").then((res) => res.data);
