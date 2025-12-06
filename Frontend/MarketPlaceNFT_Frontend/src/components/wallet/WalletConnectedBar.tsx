'use client';

import { useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';
import { useWallet } from '../../contexts/AutoConnectProvider';// Điều chỉnh path cho đúng với dự án của bạn

export default function WalletConnectedBar() {
    const { account, connect, disconnect, connecting } = useWallet();
    const [chainId, setChainId] = useState<string | null>(null);

    // Lấy chainId từ MetaMask
    useEffect(() => {
        if (typeof window === 'undefined' || !window.ethereum || !account) return;

        const updateChain = async () => {
            try {
                if (!window.ethereum) return;
                const chain = await window.ethereum.request({ method: 'eth_chainId' });
                setChainId(chain);
            } catch (err) {
                console.error('Lỗi lấy chainId:', err);
            }
        };

        updateChain();

        // Lắng nghe thay đổi mạng
        const handleChainChanged = (chain: string) => {
            setChainId(chain);
            window.location.reload(); // Reload để tương thích với dApp
        };

        window.ethereum.on('chainChanged', handleChainChanged);

        return () => {
            if (window.ethereum) {
                window.ethereum.removeListener('chainChanged', handleChainChanged);
            }
        };
    }, [account]);

    const shortenAddress = (address: string) => {
        return `${address.slice(0, 6)}...${address.slice(-4)}`;
    };

    const getNetworkName = (chainId: string) => {
        const networks: { [key: string]: string } = {
            '0x1': 'Ethereum Mainnet',
            '0xaa36a7': 'Sepolia Testnet',
            '0x5': 'Goerli Testnet',
            '0x89': 'Polygon',
            '0xa4b1': 'Arbitrum One',
            '0xa': 'Optimism',
            '0x38': 'BNB Chain',
            '0x13881': 'Mumbai (Polygon Testnet)',
        };
        return networks[chainId] || 'Unknown Network';
    };

    // Nếu đang kết nối hoặc chưa có account → hiện nút Connect
    if (!account) {
        return (
            <button
                onClick={connect}
                disabled={connecting}
                className={`w-full px-6 py-4 mb-10 text-lg font-semibold text-white bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl transition-all duration-300 shadow-lg hover:shadow-purple-500/25 z-10 ${connecting
                    ? 'opacity-70 cursor-not-allowed'
                    : 'hover:from-purple-700 hover:to-blue-700'
                    }`}
            >
                {connecting ? 'Đang kết nối ví...' : 'Connect MetaMask Wallet'}
            </button>
        );
    }

    // Đã kết nối → hiển thị thanh ví đẹp
    return (
        <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 mb-10 backdrop-blur-md">
            <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white text-xl font-bold shadow-lg">
                    Ξ
                </div>
                <div>
                    <p className="text-white font-medium">{shortenAddress(account)}</p>
                    <p className="text-white/70 text-sm">{getNetworkName(chainId || '')}</p>
                </div>
            </div>

            <div className="flex items-center gap-3">
                <span className="px-4 py-1.5 bg-green-600/20 text-green-400 text-sm font-medium rounded-full">
                    Connected
                </span>
                <button
                    onClick={disconnect}
                    className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                    title="Disconnect Wallet"
                >
                    <LogOut size={18} />
                </button>
            </div>
        </div>
    );
}