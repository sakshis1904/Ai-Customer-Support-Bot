import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";
import chatRoutes from "./routes/api.js";


dotenv.config({ path: "./.env" });

if (!process.env.OPENAI_API_KEY) {
  console.error("ERROR: Missing OpenAI API key in .env file");
} else {
  console.log("OPENAI_API_KEY loaded successfully");
}

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", chatRoutes);

mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
