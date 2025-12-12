// src/components/user/TransactionHistory.tsx
import React, { useState, useEffect } from "react";
import { FaExternalLinkAlt, FaTimes } from "react-icons/fa";
import api from "../../api/axiosInstance";
import toast from "react-hot-toast";

interface TransactionLogDTO {
  id: number;
  type: "buy" | "sell";
  amount: number;
  currency: string;
  txHash: string;
  createdAt: string;
  nftName?: string;
  counterpartyWallet?: string;
}

interface TransactionHistoryProps {
  userId: number | null;
}

const TransactionHistory: React.FC<TransactionHistoryProps> = ({ userId }) => {
  const [transactions, setTransactions] = useState<TransactionLogDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTx, setSelectedTx] = useState<TransactionLogDTO | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const fetchTransactions = async () => {
      try {
        const res = await api.get<TransactionLogDTO[]>(`/api/transaction-logs/user/${userId}`);
        setTransactions(res.data);
      } catch (err) {
        toast.error("Không tải được lịch sử giao dịch");
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [userId]);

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
            <thead className="bg-gradient-to-r from-purple-900/50 to-pink-900/50">
              <tr>
                <th className="px-8 py-5 text-left text-gray-200 font-semibold">Ngày</th>
                <th className="px-8 py-5 text-left text-gray-200 font-semibold">Loại</th>
                <th className="px-8 py-5 text-left text-gray-200 font-semibold">NFT</th>
                <th className="px-8 py-5 text-left text-gray-200 font-semibold">Giá trị</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr
                  key={tx.id}
                  className="border-t border-gray-700 hover:bg-white/5 cursor-pointer transition-all duration-200"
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
                      className={`px-5 py-2 rounded-full font-bold text-sm shadow-lg ${tx.type === "sell"
                        ? "bg-red-600/30 text-red-400 border border-red-500/50"
                        : "bg-green-600/30 text-green-400 border border-green-500/50"
                        }`}
                    >
                      {tx.type === "sell" ? "BÁN" : "MUA"}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-gray-300">
                    {tx.nftName || "N/A"}
                  </td>
                  <td className="px-8 py-6 text-gray-300">
                    {tx.amount} {tx.currency}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
                <span className="text-gray-400">Loại giao dịch</span>
                <span
                  className={`px-4 py-2 rounded-full font-bold text-lg ${selectedTx.type === "sell"
                    ? "bg-red-600/30 text-red-400"
                    : "bg-green-600/30 text-green-400"
                    }`}
                >
                  {selectedTx.type === "sell" ? "BÁN" : "MUA"}
                </span>
              </div>

              <div className="flex justify-between p-3 bg-gray-800 rounded-xl">
                <span className="text-gray-400">NFT</span>
                <span className="font-bold text-yellow-400">
                  {selectedTx.nftName || "Không rõ tên NFT"}
                </span>
              </div>

              <div className="flex justify-between p-3 bg-gray-800 rounded-xl">
                <span className="text-gray-400">Giá trị</span>
                <span className="font-bold text-xl text-yellow-400">
                  {selectedTx.amount} {selectedTx.currency}
                </span>
              </div>

              <div className="flex justify-between p-3 bg-gray-800 rounded-xl">
                <span className="text-gray-400">Đối tác</span>
                <span className="font-mono text-xs text-cyan-400">
                  {selectedTx.counterpartyWallet
                    ? `${selectedTx.counterpartyWallet.slice(0, 10)}...${selectedTx.counterpartyWallet.slice(-8)}`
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