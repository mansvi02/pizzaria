import mongoose from "mongoose";
import { Schema } from "mongoose";

const toppingSchema = new Schema({
    tname: {
        type: String
    },
    price: {
        type: Number
    },
    image: {
        type: String
    }
})

const Topping = mongoose.model("Topping", toppingSchema);
export default Topping;