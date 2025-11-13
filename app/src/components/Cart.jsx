// src/pages/Cart.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaPlus, FaMinus, FaTrashAlt } from "react-icons/fa";
import { useCart } from "../context/CartContext";

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");
  const { fetchCartCount } = useCart();

  // ✅ Fetch Cart Items
  useEffect(() => {
    const fetchCart = async () => {
      try {
        const res = await axios.get("http://localhost:5000/user/cart", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setCartItems(res.data.pizzas || []);
      } catch (error) {
        console.error("Error fetching cart:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, [token]);

  // ✅ Increase Quantity
  const handleAdd = async (pizzaId) => {
    try {
      const res = await axios.post(
        "http://localhost:5000/user/add-pizza",
        { pizzaId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      setCartItems(res.data.pizzas || []);
      fetchCartCount();
    } catch (error) {
      console.error("Error increasing quantity:", error);
    }
  };

  // ✅ Decrease Quantity
  const handleRemove = async (pizzaId) => {
    try {
      const res = await axios.post(
        "http://localhost:5000/user/remove-pizza",
        { pizzaId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      setCartItems(res.data.pizzas || []);
      fetchCartCount();
    } catch (error) {
      console.error("Error decreasing quantity:", error);
    }
  };

  // ✅ Delete Entire Pizza from Cart
  const handleDelete = async (pizzaId) => {
    try {
      const pizza = cartItems.find((p) => p.pizza._id === pizzaId);
      for (let i = 0; i < pizza.quantity; i++) {
        await handleRemove(pizzaId);
      }
      fetchCartCount();
    } catch (error) {
      console.error("Error deleting pizza:", error);
    }
  };

  // ✅ Calculate Total
  const getTotal = () =>
    cartItems.reduce(
      (acc, item) => acc + (item.customPrice || 0) * (item.quantity || 1),
      0
    );

  // ✅ Loading State
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100 text-gray-700 text-xl">
        Loading Cart...
      </div>
    );
  }

  // ✅ Empty Cart
  if (cartItems.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100 text-gray-600 text-xl">
        🛒 Your cart is empty
      </div>
    );
  }

  // ✅ Main Cart UI
  return (
    <div className="min-h-screen bg-gray-100 px-6 md:px-16 py-10">
      <h1 className="text-3xl font-bold text-center text-gray-800 mb-10">
        🛒 Your Cart
      </h1>

      <div className="max-w-6xl mx-auto space-y-6">
        {cartItems.map((item) => (
          <div
            key={item._id}
            className="bg-white rounded-xl shadow-lg p-6 flex flex-col md:flex-row justify-between items-center gap-4 border border-gray-200 hover:shadow-xl transition-all duration-300"
          >
            {/* Left Section */}
            <div className="flex items-center gap-4">
              <img
                src={item.pizza.image}
                alt={item.pizza.name}
                className="w-28 h-28 object-cover rounded-lg shadow-md"
              />
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  {item.pizza.name}
                </h2>
                <p className="text-gray-600 text-sm">
                  {item.pizza.description}
                </p>
                <p className="text-gray-800 font-semibold mt-1">
                  ₹{item.customPrice} each
                </p>
                {item.toppings?.length > 0 && (
                  <p className="text-sm text-gray-700 mt-1">
                    <span className="text-yellow-600 font-semibold">
                      Toppings:
                    </span>{" "}
                    {item.toppings.join(", ")}
                  </p>
                )}
              </div>
            </div>

            {/* Right Section (Quantity + Delete) */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleRemove(item.pizza._id)}
                className="p-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg shadow-md transition"
              >
                <FaMinus />
              </button>

              <span className="text-lg font-semibold text-gray-800">
                {item.quantity}
              </span>

              <button
                onClick={() => handleAdd(item.pizza._id)}
                className="p-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg shadow-md transition"
              >
                <FaPlus />
              </button>

              <button
                onClick={() => handleDelete(item.pizza._id)}
                className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-lg shadow-md ml-2"
              >
                <FaTrashAlt />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Total & Checkout */}
      <div className="max-w-6xl mx-auto text-right mt-10">
        <h2 className="text-2xl font-bold text-gray-800">
          Total: ₹{getTotal()}
        </h2>
        <button className="mt-4 bg-linear-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-semibold px-6 py-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
};

export default Cart;
