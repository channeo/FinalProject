// src/providers/AutoConnectProvider.tsx
import React, { useEffect, useContext, createContext, useState } from 'react';
import { ethers } from 'ethers';
import api from '../api/axiosInstance';
import Swal from 'sweetalert2';
interface WalletContextType {
  account: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  connecting: boolean
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) throw new Error('useWallet must be used within AutoConnectProvider');
  return context;
};

export const AutoConnectProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [account, setAccount] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [check, setCheck] = useState(false);

  const connect = async () => {
    if (!window.ethereum) {
      alert('Vui lòng cài MetaMask!');
      return;
    }
    try {
      // Reset account trước khi request (để user có thể chọn ví khác)
      setAccount(null);

      await disconnect();

      // Mở MetaMask để user chọn ví
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);

      if (accounts && accounts.length > 0) {
        const selectedAddr = accounts[0];
        console.log("📱 Đã chọn ví từ MetaMask:", selectedAddr);

        await updateWalletInDatabase(selectedAddr);
        setAccount(selectedAddr);
      } else {
        console.warn('Không có ví nào được chọn');
        setAccount(null);
      }
    } catch (error: any) {
      console.error('Connect failed:', error);
      setAccount(null); // Reset lại nếu có lỗi

      if (error.code === 4001) {
        console.warn('User từ chối kết nối MetaMask');
      } else {
        alert('Lỗi kết nối MetaMask: ');
      }
    }
  };
  const updateWalletInDatabase = async (address: string) => {
    const userJson = localStorage.getItem("user");
    if (!userJson) return;

    let userId: number;
    try {
      const user = JSON.parse(userJson);
      userId = user.id;
      if (user.walletAddress && user.walletAddress.toLowerCase() === address.toLowerCase()) {
        console.log("Ví đã đúng trong DB, không cần update");
        return;
      }
      if (!userId) return;
    } catch {
      return;
    }

    try {
      await api.put(
        `/api/users/${userId}/walletAddress`,
        {
          id: userId.toString(),
          walletAddress: address.toLowerCase(),
        }
      );
      console.log("✅ ĐÃ CẬP NHẬT VÍ VÀO DB:", address);

      // Cập nhật ví vào localStorage
      const user = JSON.parse(userJson);
      user.walletAddress = address.toLowerCase();
      localStorage.setItem("user", JSON.stringify(user));

    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message;
      console.error("❌ Lỗi cập nhật ví:", errorMessage);

      // Nếu ví đã được dùng → disconnect và báo lỗi cho user

      if (errorMessage.includes("đã được đăng ký")) {
        Swal.fire({
          icon: 'warning',
          title: 'Ví đã được đăng ký',
          text: `⚠️ Ví này đã được đăng ký bởi người dùng khác!\n\n${errorMessage}\n\nNhấn OK để reload trang và thử lại.`,
          confirmButtonText: 'OK',
          allowOutsideClick: false,
          didOpen: () => {
            const btn = Swal.getConfirmButton() as HTMLButtonElement;
            btn.style.backgroundColor = "#6C63FF";
            btn.style.color = "#fff";
            btn.style.border = "none";
            btn.style.boxShadow = "none";
          },
        }).then((result) => {
          if (result.isConfirmed) {
            setAccount(null);
            window.location.reload();
          }
        });
        return;
      }
      alert(`❌ Lỗi kết nối ví`);
      setAccount(null);
    }
  };
  const disconnect = async () => {
    setAccount(null);

    // Xóa walletAddress khỏi localStorage
    const userJson = localStorage.getItem('user');
    if (userJson) {
      try {
        const user = JSON.parse(userJson);
        user.walletAddress = null;
        localStorage.setItem('user', JSON.stringify(user));
        console.log("✅ Đã xóa walletAddress khỏi localStorage");
      } catch (e) {
        console.error("Lỗi xóa walletAddress:", e);
      }
    }

    try {
      const eth = (window as any).ethereum;
      if (!eth) {
        return;
      }
      await eth.request({
        method: 'wallet_revokePermissions',
        params: [{ eth_accounts: {} }],
      });
    } catch (err) {
      console.log('Revoke failed (có thể người dùng từ chối hoặc MetaMask cũ)', err);
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem('walletAddress');
    if (saved && window.ethereum) {
      connect();
    }

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) disconnect();
      else setAccount(accounts[0]);
    };

    window.ethereum?.on('accountsChanged', handleAccountsChanged);
    window.ethereum?.on('chainChanged', () => window.location.reload());

    return () => {
      window.ethereum?.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum?.removeListener('chainChanged', () => { });
    };
  }, []);

  return (
    <WalletContext.Provider value={{ account, connect, disconnect, connecting }}>
      {children}
    </WalletContext.Provider>
  );
};