// src/pages/admin/NFTDashboard.tsx
import React, { useEffect, useState, useMemo, useRef } from 'react';
import { gsap } from 'gsap';
import { Line } from 'react-chartjs-2';
import { Edit, Trash2, Search, Filter, X } from 'lucide-react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';
import { Card, Table, Form, Container, Row, Col, Badge } from 'react-bootstrap';
import api from '../../api/axiosInstance';
import { format, startOfDay, subDays, subWeeks, subMonths, subYears, parseISO } from 'date-fns';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

interface Listing {
    id: number;
    nftId: number;
    tokenId: number;
    nftName: string;
    imageUrl: string;
    price: number;
    currency: string;
    sellerWallet: string;
    status: 'active' | 'sold' | 'canceled' | 'cancelled';
    listedAt: string;
    soldAt?: string;
    category: string;
}

const NFTDashboard: React.FC = () => {
    const [listings, setListings] = useState<Listing[]>([]);
    const [timeRange, setTimeRange] = useState<'day' | 'week' | 'month' | 'year'>('day');
    const chartRef = useRef<HTMLDivElement>(null);

    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'sold' | 'canceled'>('all');
    const [selectedListing, setSelectedListing] = useState<Listing | null>(null);

    //thêm state phân trang
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    // Lấy dữ liệu từ API
    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await api.get<Listing[]>('/api/listings');
                setListings(res.data);
            } catch (err: any) {
                console.error('Lỗi tải listings:', err);
                // toast.error('Không thể tải dữ liệu listings');
            }
        };
        fetchData();
    }, []);

    // Lọc theo thời gian
    const getFilteredData = () => {
        const now = new Date();
        let cutoff = now;

        switch (timeRange) {
            case 'day':
                cutoff = startOfDay(now);
                break;
            case 'week':
                cutoff = subWeeks(now, 1);
                break;
            case 'month':
                cutoff = subMonths(now, 1);
                break;
            case 'year':
                cutoff = subYears(now, 1);
                break;
        }

        return listings.filter((item) => parseISO(item.listedAt) >= cutoff);
    };

    const filtered = useMemo(() => {
        const now = new Date();
        let cutoff = now;
        switch (timeRange) {
            case 'day':
                cutoff = startOfDay(now);
                break;
            case 'week':
                cutoff = subWeeks(now, 1);
                break;
            case 'month':
                cutoff = subMonths(now, 1);
                break;
            case 'year':
                cutoff = subYears(now, 1);
                break;
        }
        return listings.filter((item) => parseISO(item.listedAt) >= cutoff);
    }, [listings, timeRange]);

    // Tính tổng
    const stats = {
        created: filtered.length,
        sold: filtered.filter((l) => l.status === 'sold').length,
        canceled: filtered.filter((l) => l.status === 'canceled' || l.status === 'cancelled').length,
    };

    // Tạo dữ liệu cho biểu đồ zigzag theo ngày
    // Thay thế hoàn toàn hàm getChartData() bằng phiên bản nâng cao dưới đây
    const getChartData = () => {
        const isToday = timeRange === 'day';
        const dateMap = new Map<string, { created: number; sold: number; canceled: number }>();

        filtered.forEach((item) => {
            const itemDate = parseISO(item.listedAt);

            let key: string;
            if (isToday) {
                // Định dạng giờ: HH:00 (ví dụ: 14:00)
                key = format(itemDate, 'HH:00');
            } else {
                // Định dạng ngày: dd/MM
                key = format(itemDate, 'dd/MM');
            }

            if (!dateMap.has(key)) {
                dateMap.set(key, { created: 0, sold: 0, canceled: 0 });
            }

            const entry = dateMap.get(key)!;
            entry.created += 1;
            if (item.status === 'sold') entry.sold += 1;
            if (item.status === 'canceled' || item.status === 'cancelled') entry.canceled += 1;
        });

        // Tạo danh sách labels đầy đủ (để tránh bị thiếu giờ/ngày)
        let labels: string[] = [];

        if (isToday) {
            // Tạo đầy đủ 24 giờ trong ngày hôm nay
            for (let h = 0; h < 24; h++) {
                const hour = h.toString().padStart(2, '0') + ':00';
                labels.push(hour);
                if (!dateMap.has(hour)) {
                    dateMap.set(hour, { created: 0, sold: 0, canceled: 0 });
                }
            }
        } else {
            // Với tuần/tháng/năm: lấy tất cả các key có dữ liệu và sort theo thời gian
            labels = Array.from(dateMap.keys()).sort((a, b) => {
                if (timeRange === 'week' || timeRange === 'month' || timeRange === 'year') {
                    const parse = (str: string) => {
                        const [day, month] = str.split('/');
                        return new Date(new Date().getFullYear(), +month - 1, +day);
                    };
                    return parse(a).getTime() - parse(b).getTime();
                }
                return a.localeCompare(b);
            });
        }

        // Đảm bảo dữ liệu theo đúng thứ tự labels
        const getValue = (key: string, type: 'created' | 'sold' | 'canceled') => {
            return dateMap.get(key)?.[type] ?? 0;
        };

        return {
            labels,
            datasets: [
                {
                    label: 'Created',
                    data: labels.map(l => getValue(l, 'created')),
                    borderColor: '#8b5cf6',
                    backgroundColor: 'rgba(139, 92, 246, 0.15)',
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#8b5cf6',
                    pointRadius: 5,
                    pointHoverRadius: 8,
                },
                {
                    label: 'Sold',
                    data: labels.map(l => getValue(l, 'sold')),
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.15)',
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#10b981',
                    pointRadius: 5,
                    pointHoverRadius: 8,
                },
                {
                    label: 'Canceled',
                    data: labels.map(l => getValue(l, 'canceled')),
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.15)',
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#ef4444',
                    pointRadius: 5,
                    pointHoverRadius: 8,
                },
            ],
        };
    };

    // Animation GSAP khi đổi filter
    useEffect(() => {
        if (chartRef.current) {
            gsap.fromTo(
                chartRef.current,
                { opacity: 0, y: 50, scale: 0.9 },
                { opacity: 1, y: 0, scale: 1, duration: 1, ease: 'elastic.out(1, 0.5)' }
            );
        }
    }, [timeRange, listings]);


    // Dữ liệu đã lọc + tìm kiếm
    const displayedListings = useMemo(() => {
        return filtered.filter((item) => {
            const matchesSearch = (
                item.id.toString().includes(searchTerm) ||
                item.nftName.toLowerCase().includes(searchTerm.toLowerCase())
            );
            const matchesStatus =
                statusFilter === 'all' ||
                (statusFilter === 'active' && item.status !== 'sold' && item.status !== 'canceled' && item.status !== 'cancelled') ||
                (statusFilter === 'sold' && item.status === 'sold') ||
                (statusFilter === 'canceled' && (item.status === 'canceled' || item.status === 'cancelled'));

            return matchesSearch && matchesStatus;
        });
    }, [filtered, searchTerm, statusFilter]);

    // Phân trang
    const totalPages = Math.ceil(displayedListings.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentListings = displayedListings.slice(startIndex, startIndex + itemsPerPage);

    // Reset về trang 1 khi filter/search thay đổi
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, statusFilter, filtered]);

    // Đảm bảo bảng luôn có thể click được khi có overlay
    useEffect(() => {
        const forceTableClickable = () => {
            document.querySelectorAll('table tbody tr.cursor-pointer, table tbody tr.hover\\:bg-purple-900\\/20').forEach(row => {
                const el = row as HTMLElement;
                el.style.pointerEvents = 'auto';
                el.style.position = 'relative';
                el.style.zIndex = '50';
            });

            document.querySelectorAll('div.fixed, div.absolute, div[role="dialog"], div[data-headlessui-portal]').forEach(overlay => {
                const div = overlay as HTMLElement;
                if (getComputedStyle(div).pointerEvents !== 'none') {
                    div.style.pointerEvents = 'none';
                    div.style.position = 'relative';
                    const hole = document.createElement('div');
                    hole.style.position = 'absolute';
                    hole.style.inset = '0';
                    hole.style.pointerEvents = 'auto';
                    hole.style.zIndex = '10';
                    div.appendChild(hole);
                }
            });
        };
        forceTableClickable();
    }, []);


    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: 'top' as const, labels: { color: '#fff' } },
            title: {
                display: true,
                text: `Thống kê Listings - ${timeRange === 'day'
                    ? 'Hôm nay (theo giờ)'
                    : timeRange === 'week'
                        ? '7 ngày gần nhất'
                        : timeRange === 'month'
                            ? '30 ngày gần nhất'
                            : '1 năm gần nhất'
                    }`,
                color: '#ddd',
                font: { size: 18, weight: 'bold' as const },
            },
        },
        scales: {
            x: { ticks: { color: '#ccc' }, grid: { color: '#444' } },
            y: { ticks: { color: '#ccc' }, grid: { color: '#444' }, beginAtZero: true },
        },
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Bạn chắc chắn muốn xóa NFT này? Hành động không thể hoàn tác!')) return;

        try {
            await api.delete(`/api/listings/${id}`); // ← Tự thêm token, tự refresh nếu 401

            // Cập nhật UI ngay
            setListings(prev => prev.filter(l => l.id !== id));
            if (selectedListing?.id === id) setSelectedListing(null);

            toast.success('Xóa listing thành công!');
        } catch (error: any) {
            toast.error('Xóa thất bại!');
        }
    };

    return (
        <Container fluid className="text-white" style={{ background: '#121212', minHeight: '100vh', padding: '2rem' }}>
            <h3 className="mb-4">Dashboard Listings</h3>

            {/* Bộ lọc thời gian */}
            <Form.Group className="mb-4" style={{ maxWidth: '250px' }}>
                <Form.Label className="text-white">Chọn khoảng thời gian</Form.Label>
                <Form.Select
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value as any)}
                    style={{
                        background: '#121212',
                        color: '#fff',
                        border: '1px solid #555',
                        borderRadius: '0.75rem',
                    }}
                >
                    <option value="day">Hôm nay</option>
                    <option value="week">Tuần này</option>
                    <option value="month">Tháng này</option>
                    <option value="year">Năm nay</option>
                </Form.Select>
            </Form.Group>

            <div className="d-flex justify-content-start align-items-start gap-5 mb-5 flex-wrap px-4">
                {/* Tổng Created */}
                <div className="text-center">
                    <div
                        className="rounded mx-auto mb-2 shadow-sm"
                        style={{
                            width: '70px',
                            height: '14px',
                            background: 'linear-gradient(90deg, #8b5cf6, #d946ef)',
                            boxShadow: '0 4px 10px rgba(139, 92, 246, 0.4)'
                        }}
                    />
                    <div className="text-white">
                        <div className="small opacity-80 fw-medium">Tổng Created</div>
                        <div className="fs-4 fw-bold">{stats.created}</div>
                    </div>

                    <div
                        className="rounded mx-auto mb-2 shadow-sm"
                        style={{
                            width: '70px',
                            height: '14px',
                            background: 'linear-gradient(90deg, #10b981, #34d399)',
                            boxShadow: '0 4px 10px rgba(16, 185, 129, 0.4)'
                        }}
                    />
                    <div className="text-white">
                        <div className="small opacity-80 fw-medium">Đã Bán</div>
                        <div className="fs-4 fw-bold">{stats.sold}</div>
                    </div>

                    <div
                        className="rounded mx-auto mb-2 shadow-sm"
                        style={{
                            width: '70px',
                            height: '14px',
                            background: 'linear-gradient(90deg, #ef4444, #f87171)',
                            boxShadow: '0 4px 10px rgba(239, 68, 68, 0.4)'
                        }}
                    />
                    <div className="text-white">
                        <div className="small opacity-80 fw-medium">Đã Hủy</div>
                        <div className="fs-4 fw-bold">{stats.canceled}</div>
                    </div>
                </div>
            </div>

            {/* Biểu đồ zigzag */}
            <div ref={chartRef} className="mb-5 p-4 rounded shadow-lg" style={{ background: '#1e1e1e', height: '450px' }}>
                <Line data={getChartData()} options={chartOptions} />
            </div>

            {/* Bảng quản lý listing */}
            {/* ==================== TÌM KIẾM + LỌC + BẢNG ==================== */}
            <h4 className="mb-4 text-xl font-semibold text-white">Quản lý Listings</h4>

            {/* ==================== THANH TÌM KIẾM + LỌC  ==================== */}
            <div className="mb-6">
                <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">

                    {/* TÌM KIẾM – Icon bên ngoài, đẹp lung linh */}
                    <div className="flex items-center bg-gray-800/80 border border-gray-700 rounded-xl overflow-hidden focus-within:border-purple-500 focus-within:ring-2 focus-within:ring-purple-500/20 transition-all duration-300 flex-1 max-w-2xl">
                        <div className="pl-4 pr-3 py-3 text-gray-400">
                            <Search className="w-5 h-5" />
                        </div>
                        <input
                            type="text"
                            placeholder="Tìm theo id, tên NFT..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="flex-1 py-3 pr-4 bg-transparent text-white placeholder-gray-500 outline-none"
                        />
                    </div>

                    {/* LỌC TRẠNG THÁI – Icon bên ngoài, có mũi tên dropdown */}
                    <div className="flex items-center bg-gray-800/80 border border-gray-700 rounded-xl overflow-hidden focus-within:border-purple-500 focus-within:ring-2 focus-within:ring-purple-500/20 transition-all duration-300 min-w-[220px]">
                        <div className="pl-4 pr-3 py-3 text-gray-400">
                            <Filter className="w-5 h-5" />
                        </div>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value as any)}
                            className="flex-1 py-3 pr-10 bg-transparent text-white outline-none cursor-pointer appearance-none"
                            style={{
                                background: "#121212"
                            }}
                        >
                            <option value="all">Tất cả trạng thái</option>
                            <option value="active">Đang bán</option>
                            <option value="sold">Đã bán</option>
                            <option value="canceled">Đã hủy</option>
                        </select>
                    </div>

                    {/* Số lượng hiển thị – căn phải trên desktop, xuống dưới trên mobile */}
                    <div className="flex items-center text-gray-400 text-sm whitespace-nowrap lg:ml-auto lg:mt-0 mt-3 justify-center lg:justify-end">
                        Hiển thị <span className="mx-2 font-bold text-purple-400">{displayedListings.length}</span> / {filtered.length} listings
                    </div>
                </div>
            </div>

            {/* Bảng */}
            <div className="bg-gray-900/90 backdrop-blur border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
                <div className="max-h-96 overflow-y-auto">
                    <table className="w-full">
                        <thead className="sticky top-0 bg-gray-800/95 backdrop-blur z-10 border-b border-gray-700">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">ID</th>
                                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">NFT</th>
                                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Price</th>
                                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">SellerWallet</th>
                                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Create At</th>
                                <th className="px-6 py-4 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">Active</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {Array.from({ length: itemsPerPage }, (_, index) => {
                                const item = currentListings[index];

                                if (item) {
                                    return (
                                        <tr
                                            key={item.id}
                                            onClick={() => setSelectedListing(item)}
                                            className="hover:bg-purple-900/20 cursor-pointer transition-all duration-200 group"
                                        >
                                            <td className="px-6 py-5 text-sm text-gray-300 font-mono">#{item.id}</td>
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="relative">
                                                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center overflow-hidden border border-purple-500/50">
                                                            {item.imageUrl ? (
                                                                <img src={item.imageUrl} alt={item.nftName} className="w-full h-full object-cover" />
                                                            ) : (
                                                                <span className="text-white text-xs font-bold">NFT</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-white group-hover:text-purple-300 transition">
                                                            {item.nftName}
                                                        </div>
                                                        <div className="text-xs text-gray-500">{item.category}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-1">
                                                    <span className="text-lg font-bold text-emerald-400">{item.price}</span>
                                                    <span className="text-sm text-gray-400">{item.currency}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-mono text-gray-400">
                                                        {item.sellerWallet.slice(0, 8)}...{item.sellerWallet.slice(-6)}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <span
                                                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${item.status === 'sold'
                                                        ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-700'
                                                        : item.status === 'canceled' || item.status === 'cancelled'
                                                            ? 'bg-red-900/60 text-red-300 border border-red-700'
                                                            : 'bg-purple-900/60 text-purple-300 border border-purple-700'
                                                        }`}
                                                >
                                                    {item.status === 'sold' ? 'Đã bán' : item.status === 'canceled' || item.status === 'cancelled' ? 'Đã hủy' : 'Đang bán'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-sm text-gray-400">
                                                {format(parseISO(item.listedAt), 'dd/MM/yyyy')}
                                                <div className="text-xs text-gray-500">{format(parseISO(item.listedAt), 'HH:mm')}</div>
                                            </td>
                                            <td className="px-6 py-5 text-right" onClick={(e) => e.stopPropagation()}>
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => window.confirm(`Xóa NFT #${item.id}?`) && handleDelete(item.id)}
                                                        className="text-red-400 hover:text-red-300 p-2 rounded-lg hover:bg-red-900/30 transition"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                }

                                // Dòng trống để giữ layout
                                return (
                                    <tr key={`empty-${index}`} className="h-20">
                                        <td colSpan={7} className="px-6 py-5"></td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {totalPages > 1 && (
                        <div className="flex justify-center items-center gap-6 py-4 bg-gray-900/90 border-t border-gray-800">
                            <button
                                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                disabled={currentPage === 1}
                                className={`px-6 py-2 rounded-lg font-semibold transition ${currentPage === 1
                                    ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                                    : 'bg-purple-600 text-white hover:bg-purple-700'
                                    }`}
                            >
                                Previous
                            </button>

                            <span className="text-gray-300 font-medium">
                                Trang <span className="text-purple-400 font-bold">{currentPage}</span> / {totalPages}
                            </span>

                            <button
                                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                disabled={currentPage === totalPages}
                                className={`px-6 py-2 rounded-lg font-semibold transition ${currentPage === totalPages
                                    ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                                    : 'bg-purple-600 text-white hover:bg-purple-700'
                                    }`}
                            >
                                Next
                            </button>
                        </div>
                    )}

                    {/* Thông báo không có dữ liệu */}
                    {displayedListings.length === 0 && (
                        <div className="text-center py-16 text-gray-500">
                            <div className="text-2xl mb-2">Không tìm thấy listing nào</div>
                            <div className="text-sm">Thử thay đổi từ khóa hoặc bộ lọc</div>
                        </div>
                    )}
                </div>

                {displayedListings.length === 0 && (
                    <div className="text-center py-16 text-gray-500">
                        <div className="text-2xl mb-2">Không tìm thấy listing nào</div>
                        <div className="text-sm">Thử thay đổi từ khóa hoặc bộ lọc</div>
                    </div>
                )}
            </div>

            {/* ==================== MODAL CHI TIẾT NFT ==================== */}
            {selectedListing && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedListing(null)}>
                    <div
                        className="bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 p-6 border-b border-gray-800">
                            <div className="flex items-center justify-between">
                                <h3 className="text-2xl font-bold text-white">Chi tiết Listing</h3>
                                <button
                                    onClick={() => setSelectedListing(null)}
                                    className="text-gray-400 hover:text-white transition"
                                >
                                    <X size={28} />
                                </button>
                            </div>
                        </div>

                        {/* Body */}
                        <div className="p-8 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Ảnh NFT */}
                                <div className="relative group">
                                    <div className="aspect-square rounded-xl overflow-hidden border-2 border-purple-500/50 shadow-xl">
                                        {selectedListing.imageUrl ? (
                                            <img src={selectedListing.imageUrl} alt={selectedListing.nftName} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
                                                <span className="text-4xl font-bold text-white">NFT</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Thông tin */}
                                <div className="space-y-5">
                                    <div>
                                        <h4 className="text-3xl font-bold text-white mb-2">{selectedListing.nftName}</h4>
                                        <p className="text-gray-400">Token ID: <span className="font-mono text-purple-400">#{selectedListing.tokenId}</span></p>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center py-3 border-b border-gray-800">
                                            <span className="text-gray-400">Giá</span>
                                            <span className="text-2xl font-bold text-emerald-400">{selectedListing.price} {selectedListing.currency}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-3 border-b border-gray-800">
                                            <span className="text-gray-400">Trạng thái</span>
                                            <span className={`px-4 py-2 rounded-full text-sm font-medium ${selectedListing.status === 'sold' ? 'bg-emerald-900/60 text-emerald-300' :
                                                selectedListing.status === 'canceled' || selectedListing.status === 'cancelled' ? 'bg-red-900/60 text-red-300' :
                                                    'bg-purple-900/60 text-purple-300'
                                                }`}>
                                                {selectedListing.status === 'sold' ? 'Đã bán' : selectedListing.status === 'canceled' || selectedListing.status === 'cancelled' ? 'Đã hủy' : 'Đang bán'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center py-3 border-b border-gray-800">
                                            <span className="text-gray-400">Seller Wallet</span>
                                            <span className="font-mono text-sm text-gray-300">
                                                {selectedListing.sellerWallet.slice(0, 8)}...{selectedListing.sellerWallet.slice(-6)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center py-3">
                                            <span className="text-gray-400">Ngày tạo</span>
                                            <span className="text-gray-300">{format(parseISO(selectedListing.listedAt), 'dd/MM/yyyy HH:mm:ss')}</span>
                                        </div>
                                    </div>

                                    <div className="pt-6 flex gap-4">
                                        <button
                                            onClick={() => setSelectedListing(null)}
                                            className="flex-1 bg-gray-800 text-white font-bold py-3.5 rounded-xl border border-gray-700 hover:bg-gray-700 transition-all duration-200 shadow-lg"
                                        >
                                            Close
                                        </button>
                                        <button
                                            onClick={() => {
                                                if (selectedListing) {
                                                    handleDelete(selectedListing.id);
                                                }
                                            }}
                                            className="flex-1 bg-gradient-to-r from-red-600 to-rose-600 text-white font-bold py-3.5 rounded-xl hover:from-red-500 hover:to-rose-500 hover:shadow-lg hover:shadow-red-500/30 transition-all duration-200 shadow-lg flex items-center justify-center gap-2 group"
                                        >
                                            <Trash2 size={20} className="group-hover:scale-110 transition-transform" />
                                            <span>Delete NFT</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </Container>
    );
};

export default NFTDashboard;