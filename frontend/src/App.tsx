import { BrowserRouter, Routes, Route } from "react-router-dom";
import PublicLayout from "./layouts/public-layout/public-layout.jsx";
import DashboardLayout from "./layouts/dashboard-layout/dashboard-layout.jsx";
import Home from "./pages/home/home.jsx";
import Dashboard from "./pages/dashboard/dashboard.jsx";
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
        {/* Layout preview only. Add session guard and API authorization before exposing real user data. */}
        <Route path="dashboard" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<Placeholder title="Products" description="The inventory table, filters and product management will be connected to the API next." backTo="/dashboard" />} />
          <Route path="departments" element={<Placeholder title="Departments" description="Department data will be loaded from the existing API." backTo="/dashboard" />} />
          <Route path="pallets" element={<Placeholder title="Pallets" description="Pallet quantities and units per pallet will be calculated from inventory records." backTo="/dashboard" />} />
          <Route path="low-stock" element={<Placeholder title="Low stock" description="Stock alerts will be calculated from your inventory." backTo="/dashboard" />} />
          <Route path="account" element={<Placeholder title="Account" description="Account details and logout will be available after authentication is implemented." backTo="/dashboard" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
