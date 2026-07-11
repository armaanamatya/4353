import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { authRoutes } from "./authRoutes";

// Minimal bootstrap so the auth screens run on their own.
// If a teammate adds a fuller App/router later, import { authRoutes }
// into it and delete this file's routing.
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        {authRoutes}
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);