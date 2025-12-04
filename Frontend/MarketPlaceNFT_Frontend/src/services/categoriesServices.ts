import api from "../api/axiosInstance";
export interface Category {
  id: number;
  name: string;
}

export const fetchCategories = async (): Promise<Category[]> => {
  try {
    const response = await api.get<Category[]>("/api/categories"); 
    return response.data;
  } catch (error: any) {
    console.error("Lỗi khi lấy danh sách category:", error);
    // Trả về fallback nếu lỗi (để không crash UI)
    return [
      { id: 1, name: "animal" },
      { id: 4, name: "Humman" },
      { id: 5, name: "Cartoon" },
      { id: 6, name: "Toy" },
      { id: 7, name: "Film" },
    ];
  }
};