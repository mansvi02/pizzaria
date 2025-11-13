import { useEffect } from "react";
import Navbar from "./components/Navbar";
import { Route, Routes } from "react-router-dom";
import OrderPizza from "./components/OrderPizza";
import BuildPizza from "./components/BuildPizza";
import Home from "./components/Home";
import SignUp from "./components/SignUp";
import Cart from "./components/Cart";
import Login from "./components/Login";
import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoutes";

const App = () => {
  const { isLoggedIn, setIsLoggedIn } = useAuth();
  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
  }, []);

  return (
    <>
      <Navbar isLoggedIn={isLoggedIn} setIsLoggedIn={setIsLoggedIn} />
      <Routes>
        <Route
          path="/order-pizza"
          element={<ProtectedRoute element={<OrderPizza />} />}
        />
        <Route
          path="/build-pizza"
          element={<ProtectedRoute element={<BuildPizza />} />}
        />
        <Route path="/" element={<Home />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/signup" element={<SignUp />} />
        <Route
          path="/login"
          element={<Login setIsLoggedIn={setIsLoggedIn} />}
        />
      </Routes>
    </>
  );
};

export default App;