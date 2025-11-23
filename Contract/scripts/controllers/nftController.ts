import { Request, Response } from "express";
import { mintNft } from "../services/nftService.ts";
import multer from "multer";
const upload = multer({ storage: multer.memoryStorage() }).single("image");
export const mintController = async (req: Request, res: Response) => {
  try {
    const { to, name, description, imageUrl } = req.body;
    const imageBuffer = req.file?.buffer;
    const imageMimeType = req.file?.mimetype || "image/jpeg";

    const result = await mintNft(
      to,
      name,
      description,
      imageBuffer,       // nếu upload file → có buffer
      imageUrl,          // nếu gửi link → có imageUrl
      imageMimeType,
      
    );

    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};