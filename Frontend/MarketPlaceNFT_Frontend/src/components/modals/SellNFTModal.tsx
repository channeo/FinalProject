// src/components/modals/SellNFTModal.tsx
import React, { useState } from 'react';
import { FaTimes, FaSpinner } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { listNftForSale } from '../../services/nftListingServices';
import { getNftContract } from '../../exContract/nftcontract';
import { ethers } from 'ethers';

interface SellNFTModalProps {
    nft: { id: number; name: string; imageUrl: string,tokenId:number};
    onClose: () => void;
    onSuccess: () => void;
}

const SellNFTModal: React.FC<SellNFTModalProps> = ({ nft, onClose, onSuccess }) => {
    const [price, setPrice] = useState('');
    const [durationHours, setDurationHours] = useState('72');
    const [loading, setLoading] = useState(false);

    const handleSell = async () => {
        // Kiểm tra owner thật
        

        if (!price || parseFloat(price) <= 0) {
            toast.error('Vui lòng nhập giá hợp lệ!');
            return;
        }
        if (!durationHours || parseInt(durationHours) <= 0) {
            toast.error('Thời hạn phải lớn hơn 0');
            return;
        }

        setLoading(true);
        try {
            toast.loading('Vui lòng xác nhận trên MetaMask...', { id: 'listing' });
            await listNftForSale(nft.tokenId, parseFloat(price), parseInt(durationHours));
            toast.success(`Đăng bán thành công NFT #${nft.id}!`, { id: 'listing' });
            onSuccess();
            onClose();
        } catch (error: any) {
            toast.error(error.message || 'Đăng bán thất bại!', { id: 'listing' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            {/* Glow background */}
            <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 to-pink-600/20 blur-3xl" />

            <div className="relative w-full max-w-sm">
                <div className="bg-gray-900/95 backdrop-blur-2xl rounded-2xl shadow-2xl border border-purple-500/40 overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center justify-between p-5 border-b border-white/10">
                        <h3 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                            Đăng bán NFT #{nft.id}
                        </h3>
                        <button
                            onClick={onClose}
                            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
                        >
                            <FaTimes className="text-lg" />
                        </button>
                    </div>

                    {/* Compact NFT Preview */}
                    <div className="p-5">
                        <div className="relative rounded-xl overflow-hidden">
                            <img src={nft.imageUrl} alt={nft.name} className="w-full h-48 object-cover" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                            <p className="absolute bottom-3 left-3 text-white font-bold text-lg drop-shadow-lg truncate w-52">
                                {nft.name}
                            </p>
                        </div>
                    </div>

                    {/* Form - gọn nhất có thể */}
                    <div className="px-5 pb-6 space-y-4">
                        <div>
                            <label className="block text-xs text-purple-300 mb-1">Giá bán (ETH)</label>
                            <input
                                type="number"
                                step="0.0001"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                className="w-full px-4 py-3 bg-gray-800/70 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none transition"
                                placeholder="0.05"
                            />
                        </div>

                        <div>
                            <label className="block text-xs text-purple-300 mb-1">Thời hạn (giờ)</label>
                            <input
                                type="number"
                                min="1"
                                value={durationHours}
                                onChange={(e) => setDurationHours(e.target.value)}
                                className="w-full px-4 py-3 bg-gray-800/70 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none transition"
                                placeholder="72"
                            />
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button
                                onClick={handleSell}
                                disabled={loading || !price}
                                className="flex-1 py-3.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-lg font-bold disabled:opacity-50 transition flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>Đang xử lý... <FaSpinner className="animate-spin" /></>
                                ) : (
                                    'Đăng bán'
                                )}
                            </button>

                            <button
                                onClick={onClose}
                                className="px-6 py-3.5 bg-gray-700 hover:bg-gray-600 rounded-lg font-bold text-white transition"
                            >
                                Hủy
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SellNFTModal;