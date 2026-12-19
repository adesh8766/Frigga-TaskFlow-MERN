require("dotenv").config();

const mongoose = require("mongoose");
const Task = require("./models/Task");

const testMongo = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected Successfully");

        const tasks = await Task.find();

        console.log("Tasks from MongoDB:");
        console.log(tasks);

        await mongoose.disconnect();
    } catch (error) {
        console.log("Error:", error.message);
    }
};

testMongo();