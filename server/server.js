// import express from "express";
// import dotenv from "dotenv";
// import cors from "cors";
// import pool from "./config/DBconfig.js";
// import UserRoutes from "./routes/userRoutes.js"
// import ProductRoutes from "./routes/productRoutes.js"
// import createTables from "./data/createUserTable.js";
// import MessageRoutes from "./routes/messageRoutes.js"

// //configuring environmental variables
// dotenv.config();

// const app = express();

// //configuring json
// app.use(express.json());

// //configuring cors
// app.use(cors());

// //routes
// app.use('/api/user',UserRoutes);
// app.use('/api/product',ProductRoutes);
// app.use('/api/message',MessageRoutes);

// //static file
// app.use("/uploads", express.static("uploads"));

// const PORT = process.env.PORT;

// //create tables
// createTables();

// app.listen(PORT,()=>{console.log(`server is running on http://localhost:${PORT}`)});


import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import pool from "./config/DBconfig.js";
import UserRoutes from "./routes/userRoutes.js";
import ProductRoutes from "./routes/productRoutes.js";
import createTables from "./data/createUserTable.js";
import MessageRoutes from "./routes/messageRoutes.js";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ESM-compatible __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(express.json());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "*", // You can restrict this in production
    credentials: true,
  })
);

// API routes
app.use("/api/user", UserRoutes);
app.use("/api/product", ProductRoutes);
app.use("/api/message", MessageRoutes);

// Static uploads
app.use("/uploads", express.static("uploads"));

// ✅ Serve frontend from dist folder
app.use(express.static(path.join(__dirname, "dist")));

app.get(/^\/(?!api\/).*/, (req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});

// Create tables
createTables();

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server is running on http://localhost:${PORT}`);
});
