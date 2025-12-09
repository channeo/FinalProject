import React from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Loader2 } from 'lucide-react';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

interface LineChartProps {
    data: any; // lineData từ parent
    options: any; // lineOptions từ parent
    totalRevenue: number;
    completedOrderCount: number;
    loading?: boolean; // Optional để xử lý loading nếu cần
}

const LineChart: React.FC<LineChartProps> = ({
    data,
    options,
    totalRevenue,
    completedOrderCount,
    loading = false,
}) => {
    if (loading) {
        return (
            <div className="h-64 flex items-center justify-center text-gray-500">
                <Loader2 className="w-8 h-8 animate-spin mr-2" />
                <span>Đang tải biểu đồ...</span>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 z-10">
            {/* Tiêu đề biểu đồ */}
            <h2 className="text-xl font-bold text-gray-800 mb-6 text-center">
                Xu Hướng Giá Trị Order Theo Ngày
            </h2>

            {/* Biểu đồ Line – chỉ hiện khi có data */}
            {data ? (
                <Line data={data} options={options} />
            ) : (
                <div className="h-64 flex items-center justify-center text-gray-500">
                    <Loader2 className="w-8 h-8 animate-spin mr-2" />
                    <span>Đang tải biểu đồ...</span>
                </div>
            )}

            {/* PHẦN TỔNG DOANH THU – HIỂN THỊ CHẮC CHẮN KHI CÓ DỮ LIỆU */}
            <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200" style={{ color: "black" }}>
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm text-gray-600 font-medium">Tổng doanh thu thực tế</p>
                        <p className="text-2xl font-bold text-green-700">
                            {totalRevenue.toFixed(6)} ETH
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-gray-500">Theo ngày hoàn tất</p>
                        <p className="text-sm text-gray-600">
                            {completedOrderCount} đơn hàng đã hoàn tất
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LineChart;