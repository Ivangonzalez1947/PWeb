import axios from "axios";
import { clearToken, getToken } from "./session.js";

// La URL de la API se define con VITE_API_URL al compilar (ver .env.example).
// Solo en desarrollo hay un valor por defecto: en un build publicado, si falta la variable,
// el panel no debe llamar en silencio al localhost de quien lo abre. La pantalla de login lo avisa.
const apiUrl = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:3000/api" : "");

export const isApiConfigured = apiUrl !== "";

/**
 * Las imágenes de los productos se guardan como rutas del servidor ("/img/whisky.png") que sirve
 * Express, no el panel: se completan con el origen de la API. Las URL completas se dejan igual.
 * @param {string} src - Ruta o URL de la imagen.
 * @returns {string} URL que el navegador puede cargar desde el panel.
 */
export function resolveImageUrl(src) {
  if (!src.startsWith("/") || !isApiConfigured) return src;

  return new URL(apiUrl).origin + src;
}

// Cliente único de Axios: todas las pantallas piden datos a través de él.
const api = axios.create({
  baseURL: apiUrl || undefined,
  // Si Express no responde, la pantalla debe fallar con un mensaje y no quedar cargando para siempre.
  timeout: 15000,
});

// El JWT se envía en cada petición: la API del Sprint 6 lo exige para crear, editar y eliminar
// (las lecturas son públicas).
api.interceptors.request.use((config) => {
  const token = getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Quien maneja la sesión (AuthProvider) se registra aquí para enterarse de que el token venció.
let onSessionExpired = () => {};

export function setSessionExpiredHandler(handler) {
  onSessionExpired = handler;
}

// Un 401 en una petición que llevaba token significa que venció o dejó de ser válido
// (dura 15 minutos). El login no lleva token, así que sus errores no pasan por aquí.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && error.config?.headers?.Authorization) {
      clearToken();
      onSessionExpired();
    }

    return Promise.reject(error);
  },
);

/**
 * Convierte cualquier error de Axios en un texto legible para mostrar en pantalla.
 * @param {unknown} error - Error capturado en un catch.
 * @returns {string} Mensaje para el usuario.
 */
export function getErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    if (error.code === "ECONNABORTED") {
      return "La API tardó demasiado en responder. Inténtalo de nuevo.";
    }

    if (!error.response) {
      return "No se pudo conectar con la API. Revisa tu conexión y que el servidor esté disponible.";
    }

    // Se muestra el motivo real que envía la API (credenciales incorrectas, token inválido, 403...).
    return error.response.data?.error ?? `Error ${error.response.status} en la API.`;
  }

  return "Ocurrió un error inesperado.";
}

// El primer login puede tardar más: un servidor gratuito dormido necesita despertar.
export const login = (email, password) =>
  api.post("/auth/login", { email, password }, { timeout: 60000 }).then((res) => res.data.token);
export const getMe = () => api.get("/auth/me").then((res) => res.data);

export const getStats = () => api.get("/stats").then((res) => res.data);

export const getProducts = () => api.get("/products").then((res) => res.data);
export const getProduct = (id) => api.get(`/products/${id}`).then((res) => res.data);
export const createProduct = (data) => api.post("/products", data).then((res) => res.data);
export const updateProduct = (id, data) => api.put(`/products/${id}`, data).then((res) => res.data);
export const deleteProduct = (id) => api.delete(`/products/${id}`);

export const getCategories = () => api.get("/categories").then((res) => res.data);
export const getCategory = (id) => api.get(`/categories/${id}`).then((res) => res.data);
export const createCategory = (data) => api.post("/categories", data).then((res) => res.data);
export const updateCategory = (id, data) => api.put(`/categories/${id}`, data).then((res) => res.data);
export const deleteCategory = (id) => api.delete(`/categories/${id}`);
