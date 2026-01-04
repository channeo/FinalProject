// src/pages/admin/OrdersManager.tsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    TextField,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    Tabs,
    Tab,
    CircularProgress,
    Stack,
    InputAdornment,
    Avatar,
    Divider,
} from '@mui/material';
import {
    Search as SearchIcon,
    Visibility as VisibilityIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Close as CloseIcon,
    CheckCircle,
    AccessTime,
    Cancel,
} from '@mui/icons-material';
import axios from 'axios';
import { format } from 'date-fns';

interface Order {
    id: number;
    buyerWallet: string;
    listingId: number;
    price: number;
    status: 'pending' | 'completed' | 'cancelled';
    createdAt: string;
    completedAt?: string;
}

interface TransactionLog {
    id: number;
    txHash: string;
    type: string;
    amount: number;
    status: string;
    createdAt: string;
}

const OrdersManager: React.FC = () => {
    const [filters, setFilters] = useState({
        buyerWallet: '',
        status: '',
        minPrice: '',
        maxPrice: '',
        from: '',
        to: '',
    });

    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(false);
    const [openDetail, setOpenDetail] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [transactions, setTransactions] = useState<TransactionLog[]>([]);
    const [txLoading, setTxLoading] = useState(false);
    const [tabValue, setTabValue] = useState(0);

    //state phân trang
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Phân trang
    const totalPages = Math.ceil(orders.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentOrders = orders.slice(startIndex, startIndex + itemsPerPage);

    // Reset về trang 1 khi filter thay đổi hoặc fetch mới
    useEffect(() => {
        setCurrentPage(1);
    }, [filters]); // Khi bất kỳ filter nào thay đổi → reset trang

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            Object.entries(filters).forEach(([key, value]) => value && params.append(key, value));
            const res = await axios.get('/api/orders/filter', { params });
            setOrders(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchTransactions = async (orderId: number) => {
        setTxLoading(true);
        try {
            const res = await axios.get(`/api/transaction-logs/filter?relatedId=${orderId}`);
            setTransactions(res.data);
        } catch (err) {
            setTransactions([]);
        } finally {
            setTxLoading(false);
        }
    };

    const handleOpenDetail = (order: Order) => {
        setSelectedOrder(order);
        setOpenDetail(true);
        setTabValue(0);
        fetchTransactions(order.id);
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Xóa đơn hàng này?')) return;
        try {
            await axios.delete(`/api/orders/${id}`);
            fetchOrders();
        } catch (err) {
            alert('Xóa thất bại');
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const getStatusChip = (status: string) => {
        const config = {
            completed: { label: 'HOÀN THÀNH', color: '#10b981', bg: '#ecfdf5', icon: <CheckCircle sx={{ fontSize: 16 }} /> },
            pending: { label: 'ĐANG XỬ LÝ', color: '#f59e0b', bg: '#fffbeb', icon: <AccessTime sx={{ fontSize: 16 }} /> },
            cancelled: { label: 'ĐÃ HỦY', color: '#ef4444', bg: '#fef2f2', icon: <Cancel sx={{ fontSize: 16 }} /> },
        }[status] || { label: status.toUpperCase(), color: '#94a3b8', bg: '#f1f5f9', icon: null };


        return (
            <Chip
                {...(config.icon && { icon: config.icon })}
                label={config.label}
                size="small"
                sx={{
                    bgcolor: config.bg,
                    color: config.color,
                    fontWeight: 'bold',
                    borderRadius: 4,
                    border: `1px solid ${config.color}33`,
                    height: 28,
                }}
            />
        );
    };

    return (
        <Box sx={{ p: 4, backgroundColor: '#0f172a', minHeight: '100vh', color: '#e2e8f0' }}>
            <Typography
                variant="h4"
                fontWeight="bold"
                color="white"
                sx={{
                    mt: { xs: 10, sm: 12, md: 8 }, // Tăng margin-top để không bị navbar che
                    mb: 4,
                }}
            >
                Quản Lý Đơn Hàng
            </Typography>

            {/* Filter Bar - Giống hệt trang Listings */}
            <Paper sx={{ p: 3, borderRadius: 4, backgroundColor: '#1e293b', mb: 4, border: '1px solid #334155' }}>
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
                    <TextField
                        placeholder="Tìm theo ví người mua..."
                        value={filters.buyerWallet}
                        onChange={(e) => setFilters({ ...filters, buyerWallet: e.target.value })}
                        size="small"
                        sx={{
                            minWidth: 300,
                            '& .MuiOutlinedInput-root': {
                                bgcolor: '#334155',
                                color: 'white',
                                borderRadius: 3,
                                '& fieldset': { borderColor: '#475569' },
                                '&:hover fieldset': { borderColor: '#64748b' },
                            },
                            '& .MuiInputLabel-root': { color: '#94a3b8' },
                        }}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon sx={{ color: '#94a3b8' }} />
                                </InputAdornment>
                            ),
                        }}
                    />

                    <FormControl size="small" sx={{ minWidth: 180 }}>
                        <InputLabel sx={{ color: '#94a3b8' }}>Trạng thái</InputLabel>
                        <Select
                            value={filters.status}
                            label="Trạng thái"
                            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                            sx={{
                                bgcolor: '#334155',
                                color: 'white',
                                borderRadius: 3,
                                '& .MuiOutlinedInput-notchedOutline': { borderColor: '#475569' },
                            }}
                        >
                            <MenuItem value="">Tất cả trạng thái</MenuItem>
                            <MenuItem value="pending">Đang xử lý</MenuItem>
                            <MenuItem value="completed">Hoàn thành</MenuItem>
                            <MenuItem value="cancelled">Đã hủy</MenuItem>
                        </Select>
                    </FormControl>

                    <TextField
                        label="Giá từ"
                        type="number"
                        size="small"
                        value={filters.minPrice}
                        onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                bgcolor: '#334155',
                                color: 'white',
                                borderRadius: 3,
                                '& fieldset': { borderColor: '#475569' },
                                '&:hover fieldset': { borderColor: '#64748b' },
                            },
                            '& .MuiInputLabel-root': { color: '#94a3b8' },
                            minWidth: 120,  // Tùy chỉnh nếu cần
                        }}
                    />

                    <TextField
                        label="Giá đến"
                        type="number"
                        size="small"
                        value={filters.maxPrice}
                        onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                bgcolor: '#334155',
                                color: 'white',
                                borderRadius: 3,
                                '& fieldset': { borderColor: '#475569' },
                                '&:hover fieldset': { borderColor: '#64748b' },
                            },
                            '& .MuiInputLabel-root': { color: '#94a3b8' },
                            minWidth: 120,  // Tùy chỉnh nếu cần
                        }}
                    />

                    <TextField
                        label="Từ ngày"
                        type="datetime-local"
                        size="small"
                        InputLabelProps={{ shrink: true }}
                        value={filters.from}
                        onChange={(e) => setFilters({ ...filters, from: e.target.value })}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                bgcolor: '#334155',
                                color: 'white',
                                borderRadius: 3,
                                '& fieldset': { borderColor: '#475569' },
                                '&:hover fieldset': { borderColor: '#64748b' },
                            },
                            '& .MuiInputLabel-root': { color: '#94a3b8' },
                            minWidth: 160,  // Để datetime có chỗ
                        }}
                    />
                    <TextField
                        label="Đến ngày"
                        type="datetime-local"
                        size="small"
                        InputLabelProps={{ shrink: true }}
                        value={filters.to}
                        onChange={(e) => setFilters({ ...filters, to: e.target.value })}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                bgcolor: '#334155',
                                color: 'white',
                                borderRadius: 3,
                                '& fieldset': { borderColor: '#475569' },
                                '&:hover fieldset': { borderColor: '#64748b' },
                            },
                            '& .MuiInputLabel-root': { color: '#94a3b8' },
                            minWidth: 160,  // Để datetime có chỗ
                        }}
                    />

                    <Button
                        variant="contained"
                        size="large"
                        onClick={fetchOrders}
                        sx={{
                            bgcolor: '#3b82f6',
                            color: 'white',
                            fontWeight: 'bold',
                            px: 4,
                            borderRadius: 3,
                            minWidth: 140,
                            '&:hover': { bgcolor: '#2563eb' },
                        }}
                    >
                        TÌM KIẾM
                    </Button>
                </Stack>
            </Paper>

            {/* Orders Table - Giống hệt Listings */}
            <Paper sx={{ borderRadius: 4, overflow: 'hidden', backgroundColor: '#1e293b', border: '1px solid #334155' }}>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ bgcolor: '#0f172a' }}>
                                {['ID', 'Buyer Wallet', 'Listing ID', 'Giá', 'Trạng thái', 'Tạo lúc', 'Hoàn thành', 'Hành động'].map((header) => (
                                    <TableCell key={header} sx={{ color: '#cbd5e1', fontWeight: 'bold', fontSize: '0.9rem', py: 2 }}>
                                        {header}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                                        <CircularProgress sx={{ color: '#3b82f6' }} />
                                    </TableCell>
                                </TableRow>
                            ) : orders.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} align="center" sx={{ color: '#64748b', py: 8, fontSize: '1.1rem' }}>
                                        Không có đơn hàng nào
                                    </TableCell>
                                </TableRow>
                            ) : (
                                <>
                                    {/* Dòng dữ liệu thực tế */}
                                    {Array.from({ length: itemsPerPage }, (_, index) => {
                                        const order = currentOrders[index];

                                        if (order) {
                                            return (
                                                <TableRow
                                                    key={order.id}
                                                    sx={{
                                                        bgcolor: '#1e293b',
                                                        '&:hover': { bgcolor: '#334155' },
                                                        transition: 'all 0.2s',
                                                    }}
                                                >
                                                    <TableCell sx={{ color: '#e2e8f0', fontWeight: 'bold' }}>#{order.id}</TableCell>
                                                    <TableCell>
                                                        <Typography fontFamily="monospace" fontSize="0.9rem" color="#94a3b8">
                                                            {order.buyerWallet.slice(0, 10)}...{order.buyerWallet.slice(-8)}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell sx={{ color: '#e2e8f0' }}>{order.listingId}</TableCell>
                                                    <TableCell sx={{ color: '#10b981', fontWeight: 'bold' }}>
                                                        {order.price.toFixed(6)} ETH
                                                    </TableCell>
                                                    <TableCell>{getStatusChip(order.status)}</TableCell>
                                                    <TableCell sx={{ color: '#94a3b8' }}>
                                                        {format(new Date(order.createdAt), 'dd/MM/yyyy HH:mm')}
                                                    </TableCell>
                                                    <TableCell sx={{ color: '#94a3b8' }}>
                                                        {order.completedAt ? format(new Date(order.completedAt), 'dd/MM/yyyy HH:mm') : '—'}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Stack direction="row" spacing={1}>
                                                            <IconButton size="small" sx={{ color: '#3b82f6' }} onClick={() => handleOpenDetail(order)}>
                                                                <VisibilityIcon fontSize="small" />
                                                            </IconButton>
                                                            <IconButton size="small" sx={{ color: '#ef4444' }} onClick={() => handleDelete(order.id)}>
                                                                <DeleteIcon fontSize="small" />
                                                            </IconButton>
                                                        </Stack>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        }

                                        // Dòng trống để giữ layout cố định 10 dòng
                                        return (
                                            <TableRow key={`empty-${index}`} sx={{ height: 73 }}>
                                                <TableCell colSpan={8} sx={{ py: 0 }} />
                                            </TableRow>
                                        );
                                    })}

                                    {/* Phân trang - chỉ hiện khi có > 1 trang */}
                                    {totalPages > 1 && (
                                        <TableRow>
                                            <TableCell colSpan={8} sx={{ py: 2, bgcolor: '#1e293b', borderTop: '1px solid #334155' }}>
                                                <Stack direction="row" justifyContent="center" alignItems="center" spacing={4}>
                                                    <Button
                                                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                                        disabled={currentPage === 1}
                                                        variant="outlined"
                                                        sx={{
                                                            color: currentPage === 1 ? '#64748b' : '#3b82f6',
                                                            borderColor: currentPage === 1 ? '#334155' : '#3b82f6',
                                                            '&:hover': { borderColor: '#2563eb', bgcolor: '#2563eb20' },
                                                        }}
                                                    >
                                                        Previous
                                                    </Button>

                                                    <Typography sx={{ color: '#e2e8f0', fontWeight: 'bold' }}>
                                                        Trang <span style={{ color: '#3b82f6' }}>{currentPage}</span> / {totalPages}
                                                    </Typography>

                                                    <Button
                                                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                                        disabled={currentPage === totalPages}
                                                        variant="outlined"
                                                        sx={{
                                                            color: currentPage === totalPages ? '#64748b' : '#3b82f6',
                                                            borderColor: currentPage === totalPages ? '#334155' : '#3b82f6',
                                                            '&:hover': { borderColor: '#2563eb', bgcolor: '#2563eb20' },
                                                        }}
                                                    >
                                                        Next
                                                    </Button>
                                                </Stack>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {/* Detail Dialog - Cũng dark theme đẹp */}
            <Dialog open={openDetail} onClose={() => setOpenDetail(false)} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: 4, bgcolor: '#1e293b' } }}>
                <DialogTitle sx={{ bgcolor: '#0f172a', color: 'white', fontWeight: 'bold' }}>
                    Chi Tiết Đơn Hàng #{selectedOrder?.id}
                    <IconButton sx={{ position: 'absolute', right: 12, top: 12, color: '#94a3b8' }} onClick={() => setOpenDetail(false)}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent sx={{ color: '#e2e8f0' }}>
                    <Tabs value={tabValue} onChange={(_, v) => setTabValue(v)} sx={{ mb: 3 }}>
                        <Tab label="Thông tin" sx={{ color: '#94a3b8' }} />
                        <Tab label="Giao dịch" sx={{ color: '#94a3b8' }} />
                    </Tabs>
                    <Divider sx={{ bgcolor: '#334155' }} />

                    {tabValue === 0 && selectedOrder && (
                        <Box sx={{ mt: 3, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3 }}>
                            {[
                                ['Buyer Wallet', selectedOrder.buyerWallet],
                                ['Listing ID', selectedOrder.listingId],
                                ['Giá', `${selectedOrder.price.toFixed(6)} ETH`],
                                ['Trạng thái', getStatusChip(selectedOrder.status)],
                                ['Tạo lúc', format(new Date(selectedOrder.createdAt), 'dd/MM/yyyy HH:mm:ss')],
                                ['Hoàn thành', selectedOrder.completedAt ? format(new Date(selectedOrder.completedAt), 'dd/MM/yyyy HH:mm:ss') : 'Chưa hoàn thành'],
                            ].map(([label, value], index) => (
                                <Box key={index}>
                                    <Typography color="#64748b" fontSize="0.9rem">{label}</Typography>
                                    <Typography fontWeight="bold" mt={0.5}>
                                        {typeof value === 'string' ? value : value}
                                    </Typography>
                                </Box>
                            ))}
                        </Box>
                    )}

                    {tabValue === 1 && (txLoading ? <CircularProgress /> : transactions.length === 0 ? (
                        <Typography textAlign="center" color="#64748b" py={5}>Chưa có giao dịch</Typography>
                    ) : (
                        <TableContainer component={Paper} sx={{ bgcolor: '#334155', mt: 2 }}>
                            <Table size="small">
                                <TableHead><TableRow sx={{ bgcolor: '#0f172a' }}>
                                    <TableCell sx={{ color: '#cbd5e1' }}>TxHash</TableCell>
                                    <TableCell sx={{ color: '#cbd5e1' }}>Type</TableCell>
                                    <TableCell sx={{ color: '#cbd5e1' }}>Amount</TableCell>
                                    <TableCell sx={{ color: '#cbd5e1' }}>Status</TableCell>
                                    <TableCell sx={{ color: '#cbd5e1' }}>Time</TableCell>
                                </TableRow></TableHead>
                                <TableBody>
                                    {transactions.map((tx) => (
                                        <TableRow key={tx.id}>
                                            <TableCell>
                                                <a href={`https://solscan.io/tx/${tx.txHash}`} target="_blank" rel="noopener noreferrer" style={{ color: '#3b82f6' }}>
                                                    {tx.txHash.slice(0, 12)}...
                                                </a>
                                            </TableCell>
                                            <TableCell>{tx.type}</TableCell>
                                            <TableCell>{tx.amount}</TableCell>
                                            <TableCell>{getStatusChip(tx.status)}</TableCell>
                                            <TableCell sx={{ color: '#94a3b8' }}>{format(new Date(tx.createdAt), 'HH:mm dd/MM')}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    ))}
                </DialogContent>
            </Dialog>
        </Box>
    );
};

export default OrdersManager;