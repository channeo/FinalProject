// src/components/dashboard/charts/NftMintedChart.tsx
import { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import axios from 'axios';
import { format, subDays, eachDayOfInterval, startOfDay } from 'date-fns';

interface Nft {
    mintedAt: string;
}

export default function NftMintedChart() {
    const [data, setData] = useState<{ date: string; value: number }[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchNfts = async () => {
            try {
                const res = await axios.get<Nft[]>('/api'); // API bạn đã có
                const nfts = res.data;

                const last30days = eachDayOfInterval({
                    start: subDays(new Date(), 29),
                    end: new Date(),
                });

                const chartData = last30days.map((day) => {
                    const count = nfts.filter((nft) => {
                        if (!nft.mintedAt) return false;
                        const mintedDate = new Date(nft.mintedAt);
                        return startOfDay(mintedDate).getTime() === startOfDay(day).getTime();
                    }).length;

                    return {
                        date: format(day, 'dd/MM'),
                        value: count,
                    };
                });

                setData(chartData);
                setLoading(false);
            } catch (err: any) {
                setError(err.message || 'Lỗi tải dữ liệu NFT');
                setLoading(false);
            }
        };

        fetchNfts();
    }, []);

    if (loading) {
        return (
            <div className="bg-white rounded-xl shadow p-6 h-96 flex items-center justify-center">
                <p className="text-gray-500">Đang tải biểu đồ mint...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-white rounded-xl shadow p-6 h-96 flex flex-col items-center justify-center text-red-600">
                <p>Lỗi: {error}</p>
                <button onClick={() => window.location.reload()} className="mt-2 text-sm underline">
                    Thử lại
                </button>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-semibold mb-4" style={{ color: "black" }}>NFT Minted Over Time (30 ngày)</h3>
            <ResponsiveContainer width="100%" height={320}>
                <AreaChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="value" stroke="#8b5cf6" fill="#ddd6fe" strokeWidth={2} />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}