import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ element }) => {
  const { isLoggedIn } = useAuth();

  if (!isLoggedIn) {
    alert("Please login to access this page.");
    return <Navigate to="/login" replace />;
  }

  return element;
};

export default ProtectedRoute;
