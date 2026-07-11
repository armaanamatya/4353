import { Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";

// Export the auth routes so they can be dropped into whatever router
// the app scaffold ends up using — no need to edit a shared App.jsx.
export const authRoutes = [
  <Route key="login" path="/login" element={<Login />} />,
  <Route key="register" path="/register" element={<Register />} />,
];