// src/controllers/marketController.ts
import { Request, Response } from "express";
import {
  listForSale,
  cancelListing,
  buyNFT,
  getActiveListings,
  getMyNFTs,
} from "../services/marketServices.ts";

export const listForSaleController = async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  const walletAddress = (req as any).walletAddress;

  try {
    const result = await listForSale(
      Number(req.body.tokenId),
      Number(req.body.price),
      req.body.durationHours,
      walletAddress,
      authHeader
    );
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const buyNFTController = async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  const buyerAddress = (req as any).walletAddress;

  try {
    const result = await buyNFT(
      Number(req.body.tokenId),
      Number(req.body.price),
      buyerAddress,
      authHeader
    );
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const cancelListingController = async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  const walletAddress = (req as any).walletAddress;

  try {
    const result = await cancelListing(Number(req.body.tokenId), walletAddress, authHeader);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const getActiveListingsController = async (req: Request, res: Response) => {
  try {
    const listings = await getActiveListings(req.headers.authorization);
    res.json(listings);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const getMyNFTsController = async (req: Request, res: Response) => {
  try {
    const { owner } = req.query;
    const nfts = await getMyNFTs(owner as string, req.headers.authorization);
    res.json({ nfts });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};