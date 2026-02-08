import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "../components/Layout";
import ProductsPage from "../pages/ProductsPage";
import RawMaterialsPage from "../pages/RawMaterialsPage";
import SuggestionsPage from "../pages/SuggestionsPage";

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/products" replace />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/raw-materials" element={<RawMaterialsPage />} />
        <Route path="/suggestions" element={<SuggestionsPage />} />
      </Route>
    </Routes>
  );
}
