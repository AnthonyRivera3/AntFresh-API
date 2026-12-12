import { BrowserRouter, Routes, Route } from "react-router-dom";
import PublicLayout from "./layouts/public-layout/public-layout.jsx";
import DashboardLayout from "./layouts/dashboard-layout/dashboard-layout.jsx";
import AuthProvider from "./context/auth-provider";
import ProtectedRoute from "./components/protected-route/protected-route.jsx";
import AuthPage from "./pages/auth/auth.jsx";
import Account from "./pages/account/account.jsx";
import Home from "./pages/home/home.jsx";
import Dashboard from "./pages/dashboard/dashboard.jsx";
import Products from "./pages/products/products.jsx";
import Departments from "./pages/departments/departments.jsx";
import Placeholder from "./pages/placeholder/placeholder.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<AuthPage key="login" mode="login" />} />
          <Route path="register" element={<AuthPage key="register" mode="register" />} />
          <Route path="*" element={<Placeholder title="Page not found" description="This page does not exist." backTo="/" />} />
        </Route>
        {/* UI guard only; private data must also be protected by the API and database. */}
        <Route element={<ProtectedRoute />}>
        <Route path="dashboard" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<Products key="all" mode="all" />} />
          <Route path="departments" element={<Departments />} />
          <Route path="pallets" element={<Products key="pallets" mode="pallets" />} />
          <Route path="low-stock" element={<Products key="low" mode="low" />} />
          <Route path="account" element={<Account />} />
        </Route>
        </Route>
      </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
