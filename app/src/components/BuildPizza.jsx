import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import { FaCheckCircle, FaPizzaSlice } from "react-icons/fa";

const BuildPizza = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [basePizza, setBasePizza] = useState(location.state?.basePizza || null);
  const [cartPizzas, setCartPizzas] = useState([]);
  const [toppings, setToppings] = useState([]);
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [totalPrice, setTotalPrice] = useState(basePizza?.price || 0);
  const [loading, setLoading] = useState(true);
  const [selectingPizza, setSelectingPizza] = useState(!basePizza);

  // 🧩 Fetch user's cart if no basePizza passed
  useEffect(() => {
    const fetchCartPizzas = async () => {
      if (basePizza || !token) return;
      try {
        const res = await axios.get("http://localhost:5000/user/cart", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setCartPizzas(res.data.pizzas || []);
      } catch (error) {
        console.error("Error fetching cart pizzas:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCartPizzas();
  }, [basePizza, token]);

  // ✅ Fetch toppings when pizza selected
  useEffect(() => {
    if (!basePizza) return;
    const fetchToppings = async () => {
      try {
        const res = await axios.get("http://localhost:5000/toppings");
        const allToppings = res.data.toppings || [];

        const preSelected = basePizza?.toppings || [];
        setToppings(allToppings);
        setSelectedToppings(preSelected);

        const preSelectedPrices = allToppings
          .filter((t) => preSelected.includes(t.tname))
          .reduce((sum, t) => sum + (t.price || 0), basePizza?.price || 0);

        setTotalPrice(preSelectedPrices);
      } catch (error) {
        console.error("Error fetching toppings:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchToppings();
  }, [basePizza]);

  // ✅ Toggle Topping Selection
  const handleToggle = async (topping) => {
    if (!token) {
      alert("Please log in to customize your pizza!");
      navigate("/login");
      return;
    }

    try {
      const isSelected = selectedToppings.includes(topping.tname);
      const endpoint = isSelected ? "remove-topping" : "add-topping";

      await axios.post(
        `http://localhost:5000/user/${endpoint}`,
        {
          pizzaId: basePizza._id,
          topping: topping.tname,
          price: topping.price,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const updatedToppings = isSelected
        ? selectedToppings.filter((t) => t !== topping.tname)
        : [...selectedToppings, topping.tname];

      setSelectedToppings(updatedToppings);

      // Update total
      const defaultToppings = basePizza?.toppings || [];
      const addedToppings = updatedToppings.filter(
        (t) => !defaultToppings.includes(t)
      );
      const removedToppings = defaultToppings.filter(
        (t) => !updatedToppings.includes(t)
      );

      const addedPrice = toppings
        .filter((t) => addedToppings.includes(t.tname))
        .reduce((sum, t) => sum + (t.price || 0), 0);
      const removedPrice = toppings
        .filter((t) => removedToppings.includes(t.tname))
        .reduce((sum, t) => sum + (t.price || 0), 0);

      setTotalPrice(basePizza.price + addedPrice - removedPrice);
    } catch (error) {
      console.error("Error updating topping:", error.response?.data || error);
      alert("Failed to update topping. Please try again.");
    }
  };

  const handleSave = () => {
    alert(
      `✅ Your custom pizza has ${selectedToppings.length} toppings and costs ₹${totalPrice}`
    );
    navigate("/order-pizza");
  };

  // 🧩 Choose Pizza Step
  if (selectingPizza && !loading) {
    if (cartPizzas.length === 0) {
      return (
        <div className="flex justify-center items-center min-h-screen bg-gray-100 text-gray-700 text-xl">
          🛒 No pizzas in your cart to customize.
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gray-100 text-gray-800 px-6 md:px-16 py-12">
        <h1 className="text-3xl font-bold text-center mb-10 text-gray-900">
          🍕 Choose a Pizza to Customize
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {cartPizzas.map((item) => (
            <div
              key={item.pizza._id}
              onClick={() => {
                setBasePizza({
                  ...item.pizza,
                  toppings: item.toppings,
                  price: item.customPrice || item.pizza.price,
                  _id: item.pizza._id,
                });
                setSelectingPizza(false);
                setLoading(true);
              }}
              className="bg-white rounded-xl shadow-md hover:shadow-lg border border-gray-200 cursor-pointer hover:scale-105 transition-all duration-300"
            >
              <img
                src={item.pizza.image}
                alt={item.pizza.name}
                className="w-full h-44 object-cover rounded-t-xl"
              />
              <div className="p-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  {item.pizza.name}
                </h2>
                <p className="text-gray-600 text-sm mb-2">
                  {item.pizza.description}
                </p>
                <p className="text-yellow-600 font-semibold">
                  ₹{item.customPrice || item.pizza.price}
                </p>
                {item.toppings?.length > 0 && (
                  <p className="text-sm text-gray-700 mt-1">
                    <span className="text-yellow-600 font-medium">
                      Toppings:
                    </span>{" "}
                    {item.toppings.join(", ")}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 🕒 Loading State
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100 text-gray-700 text-2xl">
        Loading toppings...
      </div>
    );
  }

  // 🧩 Customization UI
  return (
    <div className="min-h-screen bg-gray-100 text-gray-800 px-6 md:px-16 py-12">
      <h1 className="text-3xl font-bold text-center mb-10 text-gray-900">
        🍕 Customize Your {basePizza.name}
      </h1>

      {/* Base Pizza Info */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-10 flex flex-col md:flex-row items-center gap-6 border border-gray-200">
        <img
          src={basePizza.image}
          alt={basePizza.name}
          className="w-44 h-44 rounded-xl object-cover shadow-md"
        />
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">
            {basePizza.name}
          </h2>
          <p className="text-sm text-gray-600 mb-2">{basePizza.description}</p>
          <p className="text-gray-700 mb-1">
            Type:{" "}
            {basePizza.type === "veg" ? (
              <span className="text-green-600 font-semibold">🌿 Veg</span>
            ) : (
              <span className="text-red-600 font-semibold">🍗 Non-Veg</span>
            )}
          </p>
          <p className="text-yellow-600 font-semibold text-lg">
            Base Price: ₹{basePizza.price}
          </p>
          <p className="text-green-600 font-semibold text-lg mt-2">
            Total Price: ₹{totalPrice}
          </p>
        </div>
      </div>

      {/* Toppings */}
      <h2 className="text-2xl font-semibold text-yellow-600 mb-6 text-center">
        Choose Your Toppings
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 mb-12">
        {toppings.map((topping) => {
          const isSelected = selectedToppings.includes(topping.tname);
          return (
            <div
              key={topping._id}
              onClick={() => handleToggle(topping)}
              className={`relative group cursor-pointer p-3 rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-md ${
                isSelected
                  ? "bg-linear-to-r from-yellow-500 to-orange-500 text-white shadow-yellow-400/50"
                  : "bg-white text-gray-800 border border-gray-200 hover:bg-gray-50"
              }`}
            >
              <div className="relative">
                <img
                  src={topping.image}
                  alt={topping.tname}
                  className="w-full h-28 object-cover rounded-xl mb-3"
                />
                {isSelected && (
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center rounded-xl">
                    <FaCheckCircle className="text-white text-3xl" />
                  </div>
                )}
              </div>
              <div className="flex justify-between items-center px-1">
                <span className="font-semibold text-sm truncate">
                  {topping.tname}
                </span>
                <span
                  className={`text-sm font-bold ${
                    isSelected ? "text-white" : "text-yellow-600"
                  }`}
                >
                  ₹{topping.price}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Save Button */}
      <div className="flex justify-center">
        <button
          onClick={handleSave}
          className="flex items-center gap-2 bg-linear-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-semibold px-6 py-3 rounded-xl text-base shadow-md hover:shadow-lg transition-all duration-300 ease-in-out"
        >
          <FaPizzaSlice className="text-lg" />
          <span>Save Custom Pizza</span>
        </button>
      </div>
    </div>
  );
};

export default BuildPizza;
