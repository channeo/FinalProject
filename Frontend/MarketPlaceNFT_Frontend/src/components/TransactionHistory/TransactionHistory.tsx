// src/components/user/TransactionHistory.tsx
import React, { useState, useEffect } from "react";
import { FaExternalLinkAlt, FaTimes } from "react-icons/fa";
import api from "../../api/axiosInstance";
import toast from "react-hot-toast";

interface TransactionLogDTO {
  id: number;
  transactionType: "buy" | "sell";
  price: number;
  currency: string;
  txHash: string;
  createdAt: string;
  nftName?: string;
  fromAddress?: string;
}

interface TransactionHistoryProps {
  userId: number | null;
}

const TransactionHistory: React.FC<TransactionHistoryProps> = ({ userId }) => {
  const [transactions, setTransactions] = useState<TransactionLogDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTx, setSelectedTx] = useState<TransactionLogDTO | null>(null);

  // state phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const fetchTransactions = async () => {
      try {
        const res = await api.get<TransactionLogDTO[]>(`/api/transaction-logs/user/${userId}/details`);
        setTransactions(res.data);
      } catch (err) {
        toast.error("Không tải được lịch sử giao dịch");
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
    setCurrentPage(1); // Reset về trang 1 mỗi khi reload dữ liệu
  }, [userId]);

  // Tính toán giao dịch cho trang hiện tại
  const totalPages = Math.ceil(transactions.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentTransactions = transactions.slice(startIndex, endIndex);

  if (loading) return <p className="text-center py-12 text-xl">Đang tải giao dịch...</p>;
  if (!userId) return null;
  if (transactions.length === 0)
    return <p className="text-center text-gray-400 py-16 text-xl">Chưa có giao dịch nào</p>;

  return (
    <>
      <h2 className="text-4xl font-bold text-center mb-10">Lịch sử giao dịch</h2>

      <div className="bg-gray-800/60 backdrop-blur-sm rounded-2xl overflow-hidden shadow-2xl border border-purple-500/20">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 border-b border-gray-700">
              <tr>
                <th className="px-8 py-5 text-left text-gray-200 font-semibold">Date</th>
                <th className="px-8 py-5 text-left text-gray-200 font-semibold">Type</th>
                <th className="px-8 py-5 text-left text-gray-200 font-semibold">Name</th>
                <th className="px-8 py-5 text-left text-gray-200 font-semibold">Price</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: itemsPerPage }, (_, index) => {
                const tx = currentTransactions[index];

                if (tx) {
                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-white/5 cursor-pointer transition-all duration-200"
                      onClick={() => setSelectedTx(tx)}
                    >
                      <td className="px-8 py-6 text-gray-300">
                        {new Date(tx.createdAt).toLocaleString("vi-VN", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="px-8 py-6">
                        <span
                          className={`px-5 py-2 rounded-full font-bold text-sm shadow-lg ${tx.transactionType === "sell"
                            ? "bg-red-600/30 text-red-400 border border-red-500/50"
                            : "bg-green-600/30 text-green-400 border border-green-500/50"
                            }`}
                        >
                          {tx.transactionType === "sell" ? "SELL" : "BUY"}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-gray-300">{tx.nftName || "N/A"}</td>
                      <td className="px-8 py-6 text-gray-300">
                        {tx.price} {tx.currency}
                      </td>
                    </tr>
                  );
                }

                // Dòng trống nếu chưa đủ 
                return (
                  <tr key={`empty-${index}`}>
                    <td className="px-8 py-6">&nbsp;</td>
                    <td className="px-8 py-6">&nbsp;</td>
                    <td className="px-8 py-6">&nbsp;</td>
                    <td className="px-8 py-6">&nbsp;</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-6 pb-4">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className={`px-5 py-2 rounded-lg font-semibold transition ${currentPage === 1
                  ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                  : "bg-gray-700 text-white hover:bg-gray-600"
                  }`}
              >
                Previous
              </button>

              <span className="text-gray-300 font-medium">
                Trang {currentPage} / {totalPages}
              </span>

              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className={`px-5 py-2 rounded-lg font-semibold transition ${currentPage === totalPages
                  ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                  : "bg-gray-700 text-white hover:bg-gray-600"
                  }`}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      {/* POPUP CHI TIẾT – SIÊU ĐẸP */}
      {selectedTx && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-gray-900 rounded-3xl p-6 max-w-xl w-full border border-purple-500/50 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Chi tiết giao dịch
              </h3>
              <button
                onClick={() => setSelectedTx(null)}
                className="text-gray-400 hover:text-white transition"
              >
                <FaTimes size={24} />
              </button>
            </div>

            <div className="space-y-4 text-base">
              <div className="flex justify-between items-center p-3 bg-gray-800 rounded-xl">
                <span className="text-gray-400">Transaction type</span>
                <span
                  className={`px-4 py-2 rounded-full font-bold text-lg ${selectedTx.transactionType === "sell"
                    ? "bg-red-600/30 text-red-400"
                    : "bg-green-600/30 text-green-400"
                    }`}
                >
                  {selectedTx.transactionType === "sell" ? "SELL" : "BUY"}
                </span>
              </div>

              <div className="flex justify-between p-3 bg-gray-800 rounded-xl">
                <span className="text-gray-400">Name</span>
                <span className="font-bold text-yellow-400">
                  {selectedTx.nftName || "Không rõ tên NFT"}
                </span>
              </div>

              <div className="flex justify-between p-3 bg-gray-800 rounded-xl">
                <span className="text-gray-400">Price</span>
                <span className="font-bold text-xl text-yellow-400">
                  {selectedTx.price} {selectedTx.currency}
                </span>
              </div>

              <div className="flex justify-between p-3 bg-gray-800 rounded-xl">
                <span className="text-gray-400">Wallet Address</span>
                <span className="font-mono text-xs text-cyan-400">
                  {selectedTx.fromAddress
                    ? `${selectedTx.fromAddress.slice(0, 10)}...${selectedTx.fromAddress.slice(-8)}`
                    : "N/A"}
                </span>
              </div>

              <div className="p-3 bg-gray-800 rounded-xl">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Transaction Hash</span>
                  <a
                    href={`https://sepolia.etherscan.io/tx/${selectedTx.txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-purple-400 hover:text-purple-300 flex items-center gap-2 font-mono text-xs"
                  >
                    {selectedTx.txHash.slice(0, 14)}...{selectedTx.txHash.slice(-12)}
                    <FaExternalLinkAlt size={14} />
                  </a>
                </div>
              </div>

              <div className="text-center text-gray-400 mt-4">
                {new Date(selectedTx.createdAt).toLocaleString("vi-VN", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </div>

            <button
              onClick={() => setSelectedTx(null)}
              className="mt-8 w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-xl font-bold text-lg transition shadow-lg"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default TransactionHistory;