// src/pages/marketplace/index.tsx
import React, { useState, useEffect } from "react";
import { useWallet } from "../../contexts/AutoConnectProvider"; // ĐÚNG ĐƯỜNG DẪN CỦA ANH
import axios from "axios";

const MarketplacePage = () => {
  const { account, connect, connecting } = useWallet(); // DÙNG ĐÚNG account + connect
  const [nfts, setNfts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadMarketplace = async () => {
    setLoading(true);
    try {
      const res = await axios.get("/api/listings/active");
      setNfts(res.data);
    } catch {
      alert("Lỗi tải marketplace");
    } finally {
      setLoading(false);
    }
  };

  const handleBuy = async (tokenId: number, price: number) => {
    if (!account) {
      connect();
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const res = await axios.post("/api/market/buy", 
        { tokenId, price },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`MUA THÀNH CÔNG NFT #${tokenId}!\nTx: ${res.data.txHash}`);
      loadMarketplace();
    } catch (err: any) {
      alert(err.response?.data?.error || "Mua thất bại");
    }
  };

  useEffect(() => {
    loadMarketplace();
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-6">
        <h1 className="text-5xl font-bold text-center mb-12">NFT Marketplace</h1>

        {!account && (
          <div className="text-center mb-12">
            <button 
              onClick={connect} 
              disabled={connecting}
              className="px-8 py-4 bg-purple-600 rounded-xl text-xl font-bold hover:bg-purple-700 disabled:opacity-70"
            >
              {connecting ? "Đang kết nối..." : "KẾT NỐI VÍ ĐỂ MUA"}
            </button>
          </div>
        )}

        {loading ? (
          <p className="text-center text-2xl">Đang tải NFT...</p>
        ) : nfts.length === 0 ? (
          <p className="text-center text-2xl text-gray-400">Chưa có NFT nào đang bán</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {nfts.map((nft) => (
              <div key={nft.tokenId} className="bg-gray-800 rounded-2xl overflow-hidden shadow-2xl hover:shadow-purple-500/50 transition">
                <img src={nft.imageUrl || "/placeholder.png"} alt={nft.name} className="w-full h-64 object-cover" />
                <div className="p-6">
                  <h3 className="text-xl font-bold truncate">{nft.name || `NFT #${nft.tokenId}`}</h3>
                  <div className="mt-4 flex justify-between items-center">
                    <span className="text-2xl font-bold text-green-400">{nft.price} ETH</span>
                    <button
                      onClick={() => handleBuy(nft.tokenId, nft.price)}
                      className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-bold hover:from-purple-700 hover:to-pink-700"
                    >
                      MUA NGAY
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MarketplacePage;