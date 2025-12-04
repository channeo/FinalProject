import api from "../api/axiosInstance";
export interface Listing {
  id: number;
  nftId: number;
  nftName: string;
  imageUrl: string;
  price: number;
  currency: string;
  sellerWallet: string;
  status: string;
  listedAt: string;
  soldAt?: string;
  category: string;
  tokenId: number;
}
export const fetchActiveListings = async (): Promise<Listing[]> => {
  try {
    const token = localStorage.getItem("accessToken");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    const res = await api.get("/api/listings/active-details", { headers });
    return res.data;
  } catch (err: any) {
    console.error("Lỗi lấy active listings:", err);
    throw new Error(err.response?.data?.message || "Lỗi không xác định");
  }
};

// Lấy listing theo ID (cho trang detail)
export const fetchListingById = async (id: number): Promise<Listing> => {
  try {
    const token = localStorage.getItem("accessToken");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    const res = await api.get(`/api/listings/${id}`, { headers });
    return res.data;
  } catch (err: any) {
    console.error("Lỗi lấy listing by id:", err);
    throw new Error(err.response?.data?.message || "Lỗi không xác định");
  }
};
