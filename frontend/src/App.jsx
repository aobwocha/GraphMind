import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useAuthContext } from "./shared/context/AuthContext";
import ProtectedRoute from "./shared/components/ProtectedRoute";
import HomePage from "./shared/pages/HomePage";
import LoginPage from "./features/auth/pages/LoginPage";
import RegisterPage from "./features/auth/pages/RegisterPage";
import GraphPage from "./features/graph/pages/GraphPage";
import TablePage from "./features/table/pages/TablePage";
import NotFoundPage from "./shared/pages/NotFoundPage";
import UserPage from "./features/user/pages/UserPage";

function Logout() {
  const { logout } = useAuthContext();
  useEffect(() => logout(), [logout]);
  return <Navigate to="/login" replace />;
}

function RegisterAndLogout() {
  const { logout } = useAuthContext();
  useEffect(() => logout(), [logout]);
  return <RegisterPage />;
}

function App() {
  const { loading } = useAuthContext();

  if (loading) return null;

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/graphview"
          element={
            <ProtectedRoute>
              <GraphPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tableview"
          element={
            <ProtectedRoute>
              <TablePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/userview"
          element={
            <ProtectedRoute>
              <UserPage />
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<NotFoundPage />} />
        <Route path="/logout" element={<Logout />} />
        <Route path="/register" element={<RegisterAndLogout />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
