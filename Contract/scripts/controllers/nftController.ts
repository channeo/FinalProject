import { Request, Response } from "express";
import { mintNft } from "../services/nftService.ts";

export const mintController = async (req: Request, res: Response) => {
  try {
    const { to, imageUrl, metadataUrl } = req.body;

    if (!to || !imageUrl || !metadataUrl) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const result = await mintNft(to, imageUrl, metadataUrl);

    res.json(result);
  } catch (error: any) {
    console.error("Mint error:", error);
    res.status(500).json({ error: error.message });
  }
};