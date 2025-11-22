import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { mintController } from "./controllers/nftController.ts";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// API từ Java hoặc frontend gọi vào
app.post("/api/nft/mint", mintController);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Node.js API chạy tại http://localhost:${PORT}`);
  console.log(`Sync data về Java: ${process.env.JAVA_BACKEND_URL}`);
});