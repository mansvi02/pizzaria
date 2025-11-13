// src/pages/OrderPizza.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useCart } from "../context/CartContext";

const OrderPizza = () => {
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cartItems, setCartItems] = useState([]); // ✅ store user's current cart
  const { fetchCartCount } = useCart();

  // 🔹 Fetch pizzas from backend root route ("/")
  useEffect(() => {
    const fetchPizzas = async () => {
      try {
        const res = await axios.get("http://localhost:5000/");
        setPizzas(res.data.pizzas);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching pizzas:", err);
        setLoading(false);
      }
    };

    fetchPizzas();
    fetchUserCart(); // ✅ Fetch cart data when page loads
  }, []);

  // 🔹 Fetch user cart to check existing pizzas
  const fetchUserCart = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await axios.get("http://localhost:5000/user/cart", {
        headers: { Authorization: `Bearer ${token}` },
      });

      // map to store both pizzaId and quantity
      const cartData = res.data.pizzas.map((p) => ({
        id: p.pizza._id || p.pizza,
        quantity: p.quantity || 1,
      }));

      setCartItems(cartData);
    } catch (error) {
      console.error("Error fetching user cart:", error);
    }
  };

  // 🔹 Add (Increase) Pizza Quantity
  const handleIncrease = async (pizzaId) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Please login first!");
        return;
      }

      await axios.post(
        "http://localhost:5000/user/add-pizza",
        { pizzaId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      await fetchUserCart();
      fetchCartCount();
    } catch (error) {
      console.error("Error increasing pizza quantity:", error);
      alert("Error updating cart.");
    }
  };

  // 🔹 Decrease Pizza Quantity / Remove if 0
  const handleDecrease = async (pizzaId) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Please login first!");
        return;
      }

      await axios.post(
        "http://localhost:5000/user/remove-pizza",
        { pizzaId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      await fetchUserCart();
      fetchCartCount();
    } catch (error) {
      console.error("Error decreasing pizza quantity:", error);
      alert("Error updating cart.");
    }
  };

  // 🔹 Get Quantity of Pizza from cartItems
  const getPizzaQuantity = (pizzaId) => {
    const item = cartItems.find((p) => p.id === pizzaId);
    return item ? item.quantity : 0;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white text-lg">
        Loading pizzas...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-6">
      <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">
        Order Your Favorite Pizzas 🍕
      </h1>

      <div className="max-w-6xl mx-auto">
        {pizzas.length > 0 ? (
          pizzas.map((pizza) => {
            const quantity = getPizzaQuantity(pizza._id);
            const isInCart = quantity > 0;

            return (
              <div
                key={pizza._id}
                className="flex flex-col md:flex-row items-center justify-between bg-white rounded-xl shadow-lg p-6 mb-6 border border-gray-200 hover:shadow-xl transition-all duration-300"
              >
                {/* Left Section */}
                <div className="flex-1 md:pr-6">
                  <div className="flex items-center gap-2 mb-2">
                    <h2 className="text-2xl font-bold text-gray-800">
                      {pizza.name}
                    </h2>
                    <div
                      className={`w-4 h-4 border-2 ${
                        pizza.isVeg
                          ? "border-green-700 bg-green-600"
                          : "border-red-700 bg-red-600"
                      } rounded-sm`}
                    ></div>
                  </div>

                  <p className="text-gray-600 text-sm mb-3">
                    {pizza.description}
                  </p>

                  <p className="text-gray-800 text-sm mb-1">
                    <span className="font-semibold text-gray-900">
                      Ingredients:
                    </span>{" "}
                    <span className="text-gray-700 italic">
                      {Array.isArray(pizza.ingredients)
                        ? pizza.ingredients.join(", ") + "."
                        : pizza.ingredients
                            ?.split(",")
                            .map((i) => i.trim())
                            .join(", ") + "."}
                    </span>
                  </p>

                  <p className="text-gray-800 text-sm mb-2">
                    <span className="font-semibold text-gray-900">
                      Toppings:
                    </span>{" "}
                    <span className="text-gray-700 italic">
                      {Array.isArray(pizza.toppings)
                        ? pizza.toppings.join(", ") + "."
                        : pizza.toppings
                            ?.split(",")
                            .map((t) => t.trim())
                            .join(", ") + "."}
                    </span>
                  </p>

                  <p className="text-lg font-semibold text-gray-900 mt-3">
                    ₹{pizza.price}.00
                  </p>
                </div>

                {/* Right Section */}
                <div className="flex flex-col items-center mt-4 md:mt-0">
                  <img
                    src={pizza.image}
                    alt={pizza.name}
                    className="w-48 h-48 object-cover rounded-lg shadow-md mb-3 transform hover:scale-105 transition-transform duration-300"
                  />

                  {/* ✅ If in cart, show + / - controls */}
                  {isInCart ? (
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleDecrease(pizza._id)}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold w-8 h-8 rounded-full shadow-md transition"
                      >
                        -
                      </button>

                      <span className="font-semibold text-lg text-gray-800">
                        {quantity}
                      </span>

                      <button
                        onClick={() => handleIncrease(pizza._id)}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold w-8 h-8 rounded-full shadow-md transition"
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleIncrease(pizza._id)}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white font-medium px-5 py-2 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
                    >
                      Add to Cart
                    </button>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <p className="text-center text-gray-600 text-lg">
            No pizzas found. 🍽️
          </p>
        )}
      </div>
    </div>
  );
};

export default OrderPizza;
