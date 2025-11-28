"use client"
import React, { useState, useEffect } from "react";
import { useWallet } from "../../contexts/AutoConnectProvider"; 
import api from "../../api/axiosInstance";

const MyNFTsPage = () => {
  const { account, connect,connecting } = useWallet();
  const [nfts, setNfts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token"); 

  const loadMyNFTs = async () => {
    if (!account) return;
    try {
      const res = await api.get(`/nft/my-nfts?owner=${account}`, {
      headers: {
        Authorization: `Bearer ${token}`,   // bắt buộc thêm cái này
      },
    });
      setNfts(res.data.nfts || []);
    } catch {
      alert("Lỗi tải NFT");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (account) loadMyNFTs();
  }, [account]);

  if (!account) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <button onClick={connect} className="px-10 py-6 bg-purple-600 rounded-2xl text-3xl font-bold hover:bg-purple-700">
          KẾT NỐI VÍ ĐỂ XEM NFT CỦA BẠN
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-6">
        <h1 className="text-5xl font-bold text-center mb-4">NFT Của Tôi</h1>
        <p className="text-center text-gray-400 mb-12">Địa chỉ: {account.slice(0, 6)}...{account.slice(-4)}</p>

        {loading ? <p className="text-center text-2xl">Đang tải...</p> : (
          nfts.length === 0 ? (
            <p className="text-center text-2xl text-gray-400">Bạn chưa có NFT nào</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {nfts.map((nft) => (
                <div key={nft.tokenId} className="bg-gray-800 rounded-2xl overflow-hidden shadow-2xl">
                  <img src={nft.imageUrl} alt="NFT" className="w-full h-64 object-cover" />
                  <div className="p-6">
                    <h3 className="text-xl font-bold">{nft.name || `NFT #${nft.tokenId}`}</h3>
                    {nft.isListed ? (
                      <div className="text-center mt-4">
                        <p className="text-2xl font-bold text-green-400">{nft.price} ETH</p>
                        <button className="mt-4 w-full py-3 bg-red-600 rounded-xl font-bold">
                          ĐANG BÁN
                        </button>
                      </div>
                    ) : (
                      <button className="mt-4 w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-bold hover:from-purple-700 hover:to-pink-700">
                        ĐĂNG BÁN
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default MyNFTsPage;