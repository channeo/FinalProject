import React, { useEffect, useState } from 'react';
import api from '../../api/axiosInstance';
import { format } from 'date-fns';
import { Loader2 } from 'lucide-react';
import LineChart from '../../views/chart/OrderLineChart';
import PieChart from '../../views/chart/OrderPieChart';
import NftMintChart from '../../views/chart/NftMintChart';

interface Order {
    id: number;
    price: number;
    completedAt: string;
    status: string;
}

interface TransactionLog {
    userId: number;
    amount: number;
    type: string;
    status: string;
}

const ChartsDashboard: React.FC = () => {
    const [lineData, setLineData] = useState<any>(null);
    const [pieData, setPieData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [totalRevenue, setTotalRevenue] = useState<number>(0);
    const [completedOrderCount, setCompletedOrderCount] = useState<number>(0);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);

                // 1. Lấy toàn bộ Orders (chỉ lấy các trường cần thiết)
                const ordersResponse = await api.get('/api/orders');
                const orders: Order[] = ordersResponse.data;

                // 2. Lấy toàn bộ Transaction Logs
                const txResponse = await api.get('/api/transaction-logs');
                const transactions: TransactionLog[] = txResponse.data;

                // =================== XỬ LÝ LINE CHART: Tổng price theo ngày ===================
                const ordersByDate = orders
                    .filter((o): o is Order & { completedAt: string } => {
                        // Chỉ lấy order đã hoàn tất + có price + có completedAt hợp lệ
                        if (!o.price || o.status !== 'completed') return false;
                        if (!o.completedAt) return false;

                        const date = new Date(o.completedAt);
                        return !isNaN(date.getTime()); // Kiểm tra ngày hợp lệ
                    })
                    .reduce((acc, order) => {
                        // Dùng completedAt để group theo ngày
                        const dateKey = format(new Date(order.completedAt!), 'yyyy-MM-dd');
                        acc[dateKey] = (acc[dateKey] || 0) + order.price;
                        return acc;
                    }, {} as Record<string, number>);

                const sortedDates = Object.keys(ordersByDate).sort();
                const totalRevenue = Object.values(ordersByDate).reduce((sum, value) => sum + value, 0);
                const completedOrders = orders.filter(o =>
                    o.price && o.status === 'completed' && o.completedAt && !isNaN(new Date(o.completedAt).getTime())
                );

                setTotalRevenue(totalRevenue);
                setCompletedOrderCount(completedOrders.length);

                // Nếu không có dữ liệu → vẫn hiển thị chart đẹp (không bị lỗi)
                if (sortedDates.length === 0) {
                    setLineData({
                        labels: ['Chưa có đơn hoàn tất'],
                        datasets: [
                            {
                                label: 'Doanh thu thực tế (theo ngày hoàn tất)',
                                data: [0],
                                borderColor: 'rgb(156, 163, 175)',
                                backgroundColor: 'rgba(156, 163, 175, 0.1)',
                                tension: 0.3,
                                fill: true,
                                pointRadius: 6,
                                pointBackgroundColor: 'rgb(156, 163, 175)',
                            },
                        ],
                    });
                } else {
                    setLineData({
                        labels: sortedDates.map(d => format(new Date(d), 'dd/MM')),
                        datasets: [
                            {
                                label: 'Doanh thu thực tế (theo ngày hoàn tất)',
                                data: sortedDates.map(date => ordersByDate[date]),
                                borderColor: 'rgb(34, 197, 94)',      // xanh lá đẹp
                                backgroundColor: 'rgba(34, 197, 94, 0.15)',
                                tension: 0.4,
                                fill: true,
                                pointBackgroundColor: 'rgb(34, 197, 94)',
                                pointRadius: 6,
                                pointHoverRadius: 8,
                                borderWidth: 3,
                            },
                        ],
                    });
                }

                // =================== XỬ LÝ PIE CHART: Tổng amount theo User ===================
                const amountByUser = transactions
                    .filter((t): t is TransactionLog => t.amount != null && t.status === 'success' && t.type === 'buy')
                    .reduce((acc, tx) => {
                        acc[tx.userId] = (acc[tx.userId] || 0) + tx.amount;
                        return acc;
                    }, {} as Record<number, number>);

                const userIds = Object.keys(amountByUser).map(Number).sort((a, b) => amountByUser[b] - amountByUser[a]);
                const pieChartFormatted = {
                    labels: userIds.map(id => `User ID: ${id}`),
                    datasets: [
                        {
                            label: 'Tổng Amount (ETH)',
                            data: userIds.map(id => amountByUser[id]),
                            backgroundColor: [
                                '#FF6384',
                                '#36A2EB',
                                '#FFCE56',
                                '#4BC0C0',
                                '#9966FF',
                                '#FF9F40',
                                '#C9CBCF',
                                '#E7E9ED',
                            ],
                            hoverOffset: 20,
                        },
                    ],
                };

                setPieData(pieChartFormatted);
            } catch (err: any) {
                console.error('Lỗi khi lấy dữ liệu cho biểu đồ:', err);
                setError('Không thể tải dữ liệu biểu đồ. Vui lòng thử lại.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const lineOptions = {
        responsive: true,
        plugins: {
            legend: { position: 'top' as const },
            title: { display: true, text: 'Xu Hướng Giá Trị Order Theo Ngày', font: { size: 18 } },
            tooltip: {
                callbacks: {
                    label: (context: any) => `${context.dataset.label}: ${context.parsed.y.toFixed(6)} ETH`,
                },
            },
        },
        scales: {
            y: { beginAtZero: true },
        },
    };

    const pieOptions = {
        responsive: true,
        plugins: {
            legend: { position: 'right' as const },
            title: { display: true, text: 'Phân Bố Tổng Amount Giao Dịch Theo User', font: { size: 18 } },
            tooltip: {
                callbacks: {
                    label: (context: any) => {
                        const value = context.parsed;
                        const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
                        const percentage = ((value / total) * 100).toFixed(1);
                        return `${context.label}: ${value.toFixed(6)} ETH (${percentage}%)`;
                    },
                },
            },
        },
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
                <span className="ml-3 text-lg">Đang tải dữ liệu biểu đồ...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-red-600 text-xl">{error}</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
                    Biểu Đồ Thống Kê NFT Marketplace
                </h1>

                {/* Grid 3 biểu đồ: Doanh thu, Pie theo user, NFT Mint */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-8 z-10">

                    {/* Biểu đồ 1: Doanh thu theo ngày (Line chart) */}
                    <div className="col-span-1 lg:col-span-2 xl:col-span-2">
                        <LineChart
                            data={lineData}
                            options={lineOptions}
                            totalRevenue={totalRevenue}
                            completedOrderCount={completedOrderCount}
                            loading={loading}
                        />
                    </div>

                    {/* Biểu đồ 2: Pie chart (Phân bổ theo User) */}
                    <div className="col-span-1">
                        <PieChart data={pieData} options={pieOptions} />
                    </div>

                    {/* Biểu đồ 3: NFT Mint chart */}
                    <div className="col-span-1 lg:col-span-2 xl:col-span-1 h-96">
                        <NftMintChart />
                    </div>

                </div>

                {/* Dòng thông tin footer */}
                <div className="mt-8 text-center text-sm text-gray-600">
                    Dữ liệu được lấy trực tiếp từ backend qua API • Cập nhật thời gian thực
                </div>
            </div>
        </div>
    );

};

export default ChartsDashboard;