import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Home from "./pages/Home/Home.jsx";
import ProductsList from "./pages/Products/ProductsList/ProductsList.jsx";
import ProductView from "./pages/Products/ProductView/ProductView.jsx";
import NewProduct from "./pages/Products/NewProduct/NewProduct.jsx";
import Profile from "./pages/Profile/Profile.jsx";
import NotFound from "./pages/NotFound/NotFound.jsx";
import CategoriesList from "./pages/Categories/CategoriesList/CategoriesList.jsx";
import NewCategory from "./pages/Categories/NewCategory/NewCategory.jsx";
import CategoryView from "./pages/Categories/CategoryView/CategoryView.jsx";
import DashboardLayout from "./components/templates/DashboardLayout/DashboardLayout.jsx";
import AuthProvider from "./auth/AuthProvider.jsx";
import ProtectedRoute from "./auth/ProtectedRoute.jsx";
import Login from "./pages/Login/Login.jsx";


const router = createBrowserRouter([
  { path: "/login", element: <Login /> }, // Única ruta pública
  {
    element: <ProtectedRoute />, // Todo lo demás exige sesión iniciada
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { path: "/", element: <Home /> }, // Muestra el componente Home
          { path: "/home", element: <Home />}, // También muestra el componente Home
          { path: "/products", element: <ProductsList /> },
          { path: "/products/:id" , element: <ProductView /> },
          { path: "/products/new", element: <NewProduct/> },
          { path: "/profile", element: <Profile /> },
          { path: "/categories", element: <CategoriesList/> },
          { path: "/categories/new", element: <NewCategory /> },
          { path: "/categories/:id", element: <CategoryView /> },
          { path: "*", element: <NotFound /> }
        ]
      }
    ]
  }
]);

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}