import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaShoppingCart,
  FaUserPlus,
  FaBars,
  FaTimes,
  FaSignOutAlt,
} from "react-icons/fa";
import Button from "./Button";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import { useCart } from "../context/CartContext";

const Navbar = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const { cartCount, fetchCartCount, setCartCount } = useCart();
  const { isLoggedIn, setIsLoggedIn } = useAuth();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsLoggedIn(false);
    setCartCount(0);
    alert("You have been logged out.");
    navigate("/login");
  };

  // ✅ Fetch user's cart count
  useEffect(() => {
    const fetchCartCount = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setCartCount(0);
        return;
      }

      try {
        const res = await axios.get("http://localhost:5000/user/cart", {
          headers: { Authorization: `Bearer ${token}` },
        });

        // Calculate total items from user's pizzas
        const totalItems = res.data.pizzas?.reduce(
          (sum, p) => sum + (p.quantity || 1),
          0
        );
        setCartCount(totalItems || 0);
      } catch (error) {
        console.error("Error fetching cart count:", error);
        setCartCount(0);
      }
    };

    fetchCartCount();
  }, [isLoggedIn]); // ✅ refetch when login state changes

  return (
    <nav className="bg-black text-gray-400 text-xl">
      <div className="flex justify-between items-center px-6 md:px-16 py-4">
        {/* Left Section */}
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="text-2xl font-bold text-gray-400 hover:text-white transition-colors duration-300"
          >
            Pizzeria
          </Link>
          <img
            src="/PizzeriaLogo.png"
            className="h-12 w-12 object-cover rounded-full"
            alt="Pizzeria Logo"
          />
        </div>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8 text-lg">
          <Link
            to="/order-pizza"
            className="hover:text-white transition-colors duration-300"
          >
            Order Pizza
          </Link>
          <Link
            to="/build-pizza"
            className="hover:text-white transition-colors duration-300"
          >
            Build Your Pizza
          </Link>

          {isLoggedIn ? (
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-linear-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-semibold px-5 py-2 rounded-xl text-base shadow-md hover:shadow-lg transition-all duration-300 ease-in-out hover:cursor-pointer"
            >
              <FaSignOutAlt className="text-lg" />
              <span>Logout</span>
            </button>
          ) : (
            <Link to="/signup">
              <Button action="Sign Up" icon={FaUserPlus} />
            </Link>
          )}

          {/* ✅ Cart Button with Badge */}
          <Link to="/cart" className="relative">
            <Button action="Cart" icon={FaShoppingCart} />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-lg">
                {cartCount}
              </span>
            )}
          </Link>
        </div>

        {/* Hamburger Icon (Mobile) */}
        <button
          className="md:hidden text-2xl text-gray-300 hover:text-white transition"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-black text-gray-300 flex flex-col items-center gap-6 py-6 border-t border-gray-700">
          <Link
            to="/order-pizza"
            onClick={() => setMenuOpen(false)}
            className="hover:text-white transition-colors duration-300"
          >
            Order Pizza
          </Link>
          <Link
            to="/build-pizza"
            onClick={() => setMenuOpen(false)}
            className="hover:text-white transition-colors duration-300"
          >
            Build Ur Pizza
          </Link>
          {isLoggedIn ? (
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-linear-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-semibold px-5 py-2 rounded-xl text-base shadow-md hover:shadow-lg transition-all duration-300 ease-in-out hover:cursor-pointer"
            >
              <FaSignOutAlt className="text-lg" />
              <span>Logout</span>
            </button>
          ) : (
            <Link to="/signup" onClick={() => setMenuOpen(false)}>
              <Button action="Sign Up" icon={FaUserPlus} />
            </Link>
          )}

          {/* ✅ Mobile Cart Button with Badge */}
          <Link
            to="/cart"
            onClick={() => setMenuOpen(false)}
            className="relative"
          >
            <Button action="Cart" icon={FaShoppingCart} />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-lg">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
