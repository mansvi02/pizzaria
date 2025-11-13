import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dbConnect from "./dbConnect/dbConnect.js";
import User from "./models/user.models.js";
import { generateToken } from "./utils/jwtToken.js";
import Pizza from "./models/pizza.models.js";
import { authMiddleware } from "./middleware/authMiddleware.js";
import Topping from "./models/toppings.models.js";

dbConnect();

const app = express();
app.use(cors());
app.use(bodyParser.json());


// Auth Controller

app.post("/user/register", async (req, res) => {
    const { name, email, password } = req.body;
    let user = await User.findOne({ email });
    if (user) {
        return res.status(400).json({ message: "User already exists" });
    }
    try {
        const newUser = new User({ name, email, password });
        const saved = await newUser.save()
        const token = generateToken(newUser);
        return res.status(201).json({
            message: "User Registeration Successful",
            saved,
            token
        })
    } catch (error) {
        console.log("Error Occurred at register auth: ", error)
    }
});

app.post("/user/login", async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User not found" })
        }
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" })
        }
        const token = generateToken(user);
        return res.status(200).json({ message: "Login Successful", user, token })
    } catch (error) {
        console.log("Error occurred at login auth: ", error)
        return res.status(500).json({ message: "Internal Server Error" });
    }
})




// Pizza Controller


app.get("/", async (req, res) => {
    try {
        const pizzas = await Pizza.find({});
        const count = pizzas.length;
        res.status(200).json({
            message: "Pizzas fetched successfully",
            count,
            pizzas
        })
    } catch (error) {
        console.log("Error in / pizzas find route: ", error)
    }
})



// User Controller

// add pizza
app.post("/user/add-pizza", authMiddleware, async (req, res) => {
    try {
        const userId = req.userId;
        const { pizzaId } = req.body;

        const user = await User.findById(userId);
        const pizza = await Pizza.findById(pizzaId);
        if (!user || !pizza)
            return res.status(404).json({ message: "User or Pizza not found" });

        const existingPizza = user.pizzas.find(
            (p) => p.pizza.toString() === pizzaId
        );

        if (!existingPizza) {
            user.pizzas.push({
                pizza: pizzaId,
                toppings: pizza.toppings,
                customPrice: pizza.price,
                quantity: 1,
            });
        } else {
            existingPizza.quantity += 1;
        }

        await user.save();
        await user.populate("pizzas.pizza");

        res.status(200).json({
            message: "Cart updated successfully",
            pizzas: user.pizzas,
        });
    } catch (error) {
        console.error("Error in /user/add-pizza:", error);
        res.status(500).json({ message: error.message });
    }
});

// decrease quantity or remove pizza
app.post("/user/remove-pizza", authMiddleware, async (req, res) => {
    try {
        const userId = req.userId;
        const { pizzaId } = req.body;

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        const cartPizza = user.pizzas.find(
            (p) => p.pizza.toString() === pizzaId
        );
        if (!cartPizza)
            return res.status(400).json({ message: "Pizza not found in cart" });

        if (cartPizza.quantity > 1) {
            cartPizza.quantity -= 1;
        } else {
            user.pizzas = user.pizzas.filter(
                (p) => p.pizza.toString() !== pizzaId
            );
        }

        await user.save();
        await user.populate("pizzas.pizza");

        res.status(200).json({
            message: "Cart updated successfully",
            pizzas: user.pizzas,
        });
    } catch (error) {
        console.error("Error in /user/remove-pizza:", error);
        res.status(500).json({ message: error.message });
    }
});


// add toppings

app.post("/user/add-topping", authMiddleware, async (req, res) => {
    try {
        const userId = req.userId;
        const { pizzaId, topping, price } = req.body;


        const user = await User.findById(userId);
        // console.log(pizzaId, topping)
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        const pizzaToUpdate = user.pizzas.find((p) => p.pizza.toString() === pizzaId);
        if (!pizzaToUpdate) {
            return res.status(404).json({ message: "Pizza not found in user's pizzas" });
        }
        if (!pizzaToUpdate.toppings.includes(topping)) {
            pizzaToUpdate.toppings.push(topping);
            pizzaToUpdate.customPrice += price;
        }
        await user.save();
        res.status(200).json({ message: "Topping added successfully", updatedPizza: pizzaToUpdate });
    } catch (error) {
        console.log("Error occured at addtopings endpoint: ", error)
    }
})


// remove toppings
app.post("/user/remove-topping", authMiddleware, async (req, res) => {
    try {
        const userId = req.userId;
        const { pizzaId, topping, price } = req.body;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const pizzaToUpdate = user.pizzas.find(
            (p) => p.pizza.toString() === pizzaId
        );

        if (!pizzaToUpdate) {
            return res
                .status(404)
                .json({ message: "Pizza not found in user's pizzas" });
        }

        const toppingIndex = pizzaToUpdate.toppings.indexOf(topping);
        if (toppingIndex !== -1) {
            pizzaToUpdate.toppings.splice(toppingIndex, 1);
            pizzaToUpdate.customPrice -= price; // ✅ decrease price
        }

        await user.save();

        res.status(200).json({
            message: "Topping removed successfully",
            updatedPizza: pizzaToUpdate,
        });
    } catch (error) {
        console.log("Error occurred at remove-topping endpoint: ", error);
        res.status(500).json({ message: error.message });
    }
});

app.get("/toppings", async (req, res) => {
    try {
        const toppings = await Topping.find({}, "tname price image");
        res.status(200).json({
            message: "Toppings fetched successfully",
            toppings
        })
    } catch (error) {
        console.log("Error occurred at /toppings: ", error)
        res.status(500).json({ message: "Internal Server Error" });
    }
})

// display Cart

app.get("/user/cart", authMiddleware, async (req, res) => {
    try {
        const userId = req.userId;

        const existingUser = await User.findById(userId).populate("pizzas.pizza");
        if (!existingUser) {
            return res.status(404).json({ message: "User not found" });
        }

        // console.log(existingUser);
        res.status(200).json({
            message: "User pizza cart fetched successfully",
            pizzas: existingUser.pizzas,
            count: existingUser.pizzas.length,
        })
    } catch (error) {
        console.log("Error occurred at /user/cart: ", error)
        res.status(500).json({ message: error.message });
    }
})

// Cart Update


// Increase pizza quantity
app.patch("/user/cart/add/:pizzaId", authMiddleware, async (req, res) => {
    try {
        const userId = req.userId;
        const { pizzaId } = req.params;

        const user = await User.findById(userId);
        const pizza = await Pizza.findById(pizzaId);

        if (!user || !pizza) return res.status(404).json({ message: "User or Pizza not found" });

        const cartPizza = user.pizzas.find(
            (p) => p.pizza.toString() === pizzaId
        );
        if (!cartPizza) {
            return res.status(404).json({ message: "Pizza not found in user's cart" });
        }
        else {
            cartPizza.quantity += 1;
        }
        await user.save();
        return res.status(200).json({
            message: "Pizza quantity increased in user's cart",
            pizzaCart: user.pizzas
        })

    } catch (error) {
        console.log("Error occurred at /user/cart/update: ", error)
    }
})

// Decrease pizza quantity

app.patch("/user/cart/remove/:pizzaId", authMiddleware, async (req, res) => {
    try {
        const userId = req.userId;
        const { pizzaId } = req.params;

        const user = await User.findById(userId);
        const pizza = await Pizza.findById(pizzaId);

        if (!user || !pizza) return res.status(404).json({ message: "User or Pizza not found" });

        const cartPizza = user.pizzas.find(
            (p) => p.pizza.toString() === pizzaId
        );
        if (!cartPizza) {
            return res.status(404).json({ message: "Pizza not found in user's cart" });
        }
        else {
            cartPizza.quantity -= 1;
            if (cartPizza.quantity === 0) {
                user.pizzas = user.pizzas.filter(p => p.pizza.toString() !== pizzaId);
                return res.status(200).json({
                    message: "Pizza removed from user's cart",
                    pizzaCart: user.pizzas
                })
            }
        }
        await user.save();
        return res.status(200).json({
            message: "Pizza quantity decreased in user's cart",
            pizzaCart: user.pizzas
        })

    } catch (error) {
        console.log("Error occurred at /user/cart/update: ", error)
    }
})


// Wishlist feature can be added later


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(` Server running on http://localhost:${PORT}`));
