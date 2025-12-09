import { Pi } from "lucide-react";
import { PinataSDK } from "pinata";
import type { UploadResponse } from "pinata";


const PINATA_JWT = import.meta.env.VITE_PINATA_JWT?.trim();
const PINATA_CLOUD = import.meta.env.VITE_PINATA_CLOUD?.trim();
if (!PINATA_JWT) throw new Error("Thiếu PINATA_JWT trong .env");

const pinata = new PinataSDK({
    pinataJwt: PINATA_JWT,
    pinataGateway: PINATA_CLOUD,

});

export const uploadToIPFS = async (
  name: string = "Unnamed NFT",
  description: string = "No description",
  imageBuffer?: Buffer,
  imageUrl?: string,
  imageMimeType: string = "image/jpeg",
  attributes: Array<{ trait_type: string; value: string }> = []
): Promise<string> => {
  try {
    if (!imageBuffer && !imageUrl) {
      throw new Error("Phải có imageBuffer HOẶC imageUrl");
    }

    const safeName = String(name || "Unnamed_NFT").trim() || "Unnamed_NFT";

    let finalImage: string;
    if (imageUrl && typeof imageUrl === "string" && imageUrl.trim()) {
      finalImage = imageUrl.trim();
      console.log("Dùng link ảnh có sẵn:", finalImage);
    } else if (imageBuffer && imageBuffer.length > 0) {
      finalImage = `data:${imageMimeType};base64,${imageBuffer.toString("base64")}`;
      console.log("Nhúng base64 (GIF/PNG/JPG đều chạy ngon)");
    } else {
      throw new Error("Ảnh không hợp lệ");
    }

    // === TẠO METADATA ===
    const metadata = {
      name: safeName,
      description: description || "No description",
      image: finalImage,
      attributes: attributes || [],
    };

    // === TẠO FILE JSON ===
    const jsonStr = JSON.stringify(metadata, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const fileName = `${safeName.replace(/[^a-zA-Z0-9_-]/g, "_")}.json`;
    const file = new File([blob], fileName, { type: "application/json" });

    // === UPLOAD PINATA – DÙNG ĐÚNG TYPE MỚI ===
    const upload: UploadResponse = await pinata.upload.public.file(file, {
      metadata: { name: fileName },
    });

    // === LẤY CID (KHÔNG CÒN IpfsHash NỮA) ===
    const cid = upload.cid;
    if (!cid) throw new Error("Pinata không trả về CID");

    const url = `https://gateway.pinata.cloud/ipfs/${cid}`;
    console.log("UPLOAD PINATA THÀNH CÔNG →", url);
    return url;

  } catch (error: any) {
    console.error("Upload IPFS thất bại:", error);
    throw new Error("IPFS upload failed: " + (error.message || String(error)));
  }

  
};
// utils/uploadToPinata.ts (tạo file mới nếu chưa có)
export const uploadToPinata = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);

    const pinataApiKey = import.meta.env.VITE_PINATA_API_KEY;
    const pinataSecret = import.meta.env.VITE_PINATA_SECRET_KEY;

    if (!pinataApiKey || !pinataSecret) {
        throw new Error("Thiếu Pinata API Key! Vui lòng thêm vào .env");
    }

    const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
        method: "POST",
        headers: {
            pinata_api_key: pinataApiKey,
            pinata_secret_api_key: pinataSecret,
        },
        body: formData,
    });

    if (!res.ok) {
        const err = await res.text();
        throw new Error(`Pinata upload failed: ${err}`);
    }

    const data = await res.json();
    return `https://gateway.pinata.cloud/ipfs/${data.IpfsHash}`;
};
// utils/uploadMetadataToPinata.ts
export const uploadMetadataToPinata = async (
    metadata: any,
    fileName: string = "metadata.json"
): Promise<string> => {
    const blob = new Blob([JSON.stringify(metadata, null, 2)], { type: "application/json" });
    const file = new File([blob], fileName);

    const formData = new FormData();
    formData.append("file", file);

    // Thêm metadata để Pinata nhận diện
    const pinataMetadata = {
        name: `${metadata.name} #metadata`,
        keyvalues: { name: metadata.name },
    };

    const pinataApiKey = import.meta.env.VITE_PINATA_API_KEY;
    const pinataSecret = import.meta.env.VITE_PINATA_SECRET_KEY;

    const res = await fetch(
        `https://api.pinata.cloud/pinning/pinFileToIPFS?pinataMetadata=${JSON.stringify(pinataMetadata)}`,
        {
            method: "POST",
            headers: {
                pinata_api_key: pinataApiKey,
                pinata_secret_api_key: pinataSecret,
            },
            body: formData,
        }
    );

    if (!res.ok) throw new Error("Upload metadata thất bại");
    const data = await res.json();
    return `https://gateway.pinata.cloud/ipfs/${data.IpfsHash}`;
};