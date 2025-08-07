import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "../auth/Login";
import Signup from "../auth/Signup";
import Dashboard from "../pages/Dashboard";
import NotFound from "../pages/NotFound";

const isAuthenticated = () => {
  // à adapter avec ton système d'authentification
  return localStorage.getItem("token") !== null;
};

const AppRoutes = () => {
  return (
    <Router>
      <Routes>
        {/* Redirection vers /login par défaut */}
        <Route path="/" element={<Navigate to="/login" />} />

        {/* Auth Pages */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Page protégée */}
        <Route
          path="/dashboard"
          element={isAuthenticated() ? <Dashboard /> : <Navigate to="/login" />}
        />

        {/* Page non trouvée */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
};

export default AppRoutes;
