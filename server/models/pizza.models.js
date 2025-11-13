import mongoose from "mongoose";

const pizzaSchema = new mongoose.Schema(
    {

        name: {
            type: String,
            required: true,
            trim: true,
        },
        type: {
            type: String,
            enum: ["veg", "nonveg"],
            required: true,
        },
        price: {
            type: Number,
            required: true,
        },
        image: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            required: true,
        },
        ingredients: [
            {
                type: String,
            }
        ],
        toppings: [
            {
                type: String
            },
        ],


    },
    { timestamps: true }
);

const Pizza = mongoose.model("Pizza", pizzaSchema);
export default Pizza