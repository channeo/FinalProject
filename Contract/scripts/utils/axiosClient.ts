import axios from "axios";

const JAVA_URL = process.env.JAVA_BACKEND_URL!;

export const syncToJava = async (endpoint: string, data: any) => {
  try {
    await axios.post(`${JAVA_URL}/${endpoint}`, data);
    console.log("Synced to Java:", endpoint, data.tokenId || "");
  } catch (error: any) {
    console.error("Lỗi sync Java:", error.message);
  }
};