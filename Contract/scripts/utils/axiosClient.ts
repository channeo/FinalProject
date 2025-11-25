import axios from "axios";

const JAVA_URL = process.env.JAVA_BACKEND_URL;

export const syncToJava = async (endpoint: string, data: any) => {
  try {
    await axios.post(`${JAVA_URL}/${endpoint}`, data);
    console.log("Synced to Java:", endpoint, data.tokenId || "");
  } catch (error: any) {
    console.error("Lỗi sync Java:", error.message);
  }
};
export const putToJava = async (endpoint: string, data: any) => {
  try {
    await axios.put(`${JAVA_URL}/${endpoint}`, data);
    console.log("PUT to Java:", endpoint, data.tokenId || "");
  }catch (error: any) {
    console.error("Lỗi PUT Java:", error.message);
  }
}
export const getFromJava = async (endpoint: string, data: any) => {
  try {
    const response = await axios.get(`${JAVA_URL}/${endpoint}`,data);
    console.log("GET from Java:", endpoint);
    return response.data;
  }
  catch (error: any) {
    console.error("Lỗi GET Java:", error.message);
  }
}
export const deleteFromJava = async (endpoint: string, data: any) => {
  try {
    await axios.delete(`${JAVA_URL}/${endpoint}`,data);
    console.log("DELETE from Java:", endpoint);
  }
  catch (error: any) {
    console.error("Lỗi DELETE Java:", error.message);
  }
}