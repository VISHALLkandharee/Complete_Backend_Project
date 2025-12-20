import express from "express";
const app = express();
import authRoutes from "./routes/authRoutes";
import helmet from "helmet";
import cors from "cors";
import errorHandlerMiddleware from "./middlewares/errorHandlerMiddleware";

// security middleware
app.use(helmet());
app.use(cors());

// body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("Hello, World!");
});


app.use("/auth", authRoutes);

app.use(errorHandlerMiddleware);

export default app;
