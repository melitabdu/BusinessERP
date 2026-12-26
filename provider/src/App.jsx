import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import { BusinessAuthProvider } from "./context/BusinessAuthContext";

import BusinessLoginPage from "./pages/BusinessLoginPage";
import BusinessDashboard from "./pages/BusinessDashboard";

const App = () => {
  return (
    <BusinessAuthProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />

        <Route
          path="/login"
          element={<BusinessLoginPage />}
        />

        <Route
          path="/business/dashboard"
          element={<BusinessDashboard />}
        />

        <Route
          path="*"
          element={<Navigate to="/login" />}
        />
      </Routes>
    </BusinessAuthProvider>
  );
};

export default App;