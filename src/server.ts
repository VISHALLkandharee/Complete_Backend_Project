import dotenv from "dotenv";
dotenv.config();
import { Router } from "express";
import app from "./app";
import connectDatabase from "./config/Database";
import userModel from "./models/userModel";

const PORT = process.env.PORT || 3000;



connectDatabase();

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
