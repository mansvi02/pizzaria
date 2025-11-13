import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        password: {
            type: String,
            required: true,
            minlength: 6,
        },


        pizzas: [
            {
                pizza: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Pizza",
                    // required: true,
                },

                toppings: [
                    {
                        type: String
                    },
                ],

                quantity: {
                    type: Number,
                    default: 1
                },
                customPrice: {
                    type: Number,
                    default: 0
                }
            },
        ],
    },
    { timestamps: true }
);


userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});


userSchema.methods.comparePassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;
