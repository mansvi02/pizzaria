import mongoose from "mongoose";

const mongo_uri = "mongodb://localhost:27017/pizzaria";

const dbConnect = async () => {
    try {
        await mongoose.connect(mongo_uri);
        console.log("Connected to MongoDB successfully");
    } catch (error) {
        console.error("Error connecting to MongoDB:", error);
    }
}

export default dbConnect;