import { BrowserRouter, Routes, Route } from "react-router-dom";
import PublicLayout from "./layouts/public-layout/public-layout.jsx";
import DashboardLayout from "./layouts/dashboard-layout/dashboard-layout.jsx";
import Home from "./pages/home/home.jsx";
import Dashboard from "./pages/dashboard/dashboard.jsx";
import Products from "./pages/products/products.jsx";
import Departments from "./pages/departments/departments.jsx";
import Placeholder from "./pages/placeholder/placeholder.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Placeholder title="Sign in" description="Supabase authentication will be connected in the authentication phase." backTo="/" />} />
          <Route path="register" element={<Placeholder title="Create an account" description="Business account registration will be connected in the authentication phase." backTo="/" />} />
          <Route path="*" element={<Placeholder title="Page not found" description="This page does not exist." backTo="/" />} />
        </Route>
        {/* Public catalog preview only. Add session guard and API authorization before exposing private inventory. */}
        <Route path="dashboard" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<Products key="all" mode="all" />} />
          <Route path="departments" element={<Departments />} />
          <Route path="pallets" element={<Products key="pallets" mode="pallets" />} />
          <Route path="low-stock" element={<Products key="low" mode="low" />} />
          <Route path="account" element={<Placeholder title="Account" description="Account details and logout will be available after authentication is implemented." backTo="/dashboard" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
