import React, { useEffect, useState } from 'react';
import {
    Shield, User, Plus, Trash2, X, Mail, FileText, Calendar, Loader2,
    Edit2, Save, XCircle, Search
} from 'lucide-react';
import axios from 'axios';

interface Role {
    id: number;
    name: string;
    description: string;
    createdAt: string;
}

interface UserType {
    id: number;
    username: string;
    email: string;
    walletAddress?: string;
    avatarUrl?: string | null;
    bio?: string | null;
    createdAt: string;
    updatedAt?: string | null;
    roles: Role[];
}

const API_BASE = '/api/users';
const ROLES_API = '/api/roles';

const getAuthToken = () => localStorage.getItem('token') || '';

type ActiveTab = 'admins' | 'users' | 'create';

export default function UserManagementDashboard() {
    const [activeTab, setActiveTab] = useState<ActiveTab>('users');
    const [admins, setAdmins] = useState<UserType[]>([]);
    const [users, setUsers] = useState<UserType[]>([]);
    const [allRoles, setAllRoles] = useState<Role[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [loadingRoles, setLoadingRoles] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingData, setEditingData] = useState({ username: '', email: '' });
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    //state phân trang
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;

    const [createForm, setCreateForm] = useState({
        username: '',
        email: '',
        password: '',
        roleId: null as number | null
    });
    const [creating, setCreating] = useState(false);
    const [createError, setCreateError] = useState<string | null>(null);

    const fetchAllUsers = async () => {
        try {
            setLoading(true);
            setError(null);
            const token = getAuthToken();
            if (!token) throw new Error("Chưa đăng nhập");

            const response = await axios.get<UserType[]>(API_BASE, {
                headers: { Authorization: `Bearer ${token}` },
            });

            const adminList = response.data.filter(u => u.roles.some(r => r.name === 'ROLE_ADMIN'));
            const userList = response.data.filter(u =>
                u.roles.some(r => r.name === 'ROLE_USER') && !u.roles.some(r => r.name === 'ROLE_ADMIN')
            );

            setAdmins(adminList);
            setUsers(userList);
        } catch (err: any) {
            setError("Không thể tải dữ liệu: " + (err.response?.data?.message || err.message));
        } finally {
            setLoading(false);
        }
    };

    const fetchRoles = async () => {
        try {
            setLoadingRoles(true);
            const token = getAuthToken();
            const res = await axios.get<Role[]>(ROLES_API, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setAllRoles(res.data);
        } catch (err) {
            console.error("Lỗi tải roles:", err);
        } finally {
            setLoadingRoles(false);
        }
    };

    useEffect(() => {
        fetchAllUsers();
        fetchRoles();
    }, []);

    const handleDelete = async (userId: number) => {
        if (!confirm("Xác nhận xóa tài khoản này? Không thể hoàn tác!")) return;
        try {
            setDeleting(true);
            const token = getAuthToken();
            await axios.delete(`${API_BASE}/${userId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setAdmins(prev => prev.filter(u => u.id !== userId));
            setUsers(prev => prev.filter(u => u.id !== userId));
            alert("Xóa thành công!");
            closeModal();
        } catch (err: any) {
            alert("Xóa thất bại: " + (err.response?.data?.message || "Lỗi server"));
        } finally {
            setDeleting(false);
        }
    };

    const handleSave = async () => {
        if (!selectedUser) return;
        if (!editingData.username.trim() || !editingData.email.trim()) {
            alert("Username và Email không được để trống!");
            return;
        }
        try {
            setSaving(true);
            const token = getAuthToken();
            const res = await axios.put(`${API_BASE}/${selectedUser.id}`, {
                username: editingData.username,
                email: editingData.email,
            }, {
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            });

            const updated = res.data;
            setAdmins(prev => prev.map(u => u.id === selectedUser.id ? { ...u, ...updated } : u));
            setUsers(prev => prev.map(u => u.id === selectedUser.id ? { ...u, ...updated } : u));
            setSelectedUser(prev => prev ? { ...prev, ...updated } : null);
            setIsEditing(false);
            alert("Cập nhật thành công!");
        } catch (err: any) {
            alert("Lỗi: " + (err.response?.data?.message || "Cập nhật thất bại"));
        } finally {
            setSaving(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!createForm.username || !createForm.email || !createForm.password || !createForm.roleId) {
            setCreateError("Vui lòng điền đầy đủ thông tin");
            return;
        }
        try {
            setCreating(true);
            setCreateError(null);
            const token = getAuthToken();
            const role = allRoles.find(r => r.id === createForm.roleId);
            const roleName = role?.name === 'ROLE_ADMIN' ? 'admin' : 'user';

            await axios.post('/api/auth/signup', {
                username: createForm.username,
                email: createForm.email,
                passwordHash: createForm.password,
                role: [roleName]
            }, {
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
            });

            alert("Tạo tài khoản thành công!");
            setCreateForm({ username: '', email: '', password: '', roleId: null });
            fetchAllUsers();
            setActiveTab('admins');
        } catch (err: any) {
            setCreateError(err.response?.data?.message || "Tạo thất bại");
        } finally {
            setCreating(false);
        }
    };

    const openModal = (user: UserType) => {
        setSelectedUser(user);
        setEditingData({ username: user.username, email: user.email });
        setIsEditing(false);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedUser(null);
        setIsEditing(false);
    };

    const formatDate = (date: string) => new Date(date).toLocaleDateString('vi-VN', {
        year: 'numeric', month: 'short', day: 'numeric'
    });

    const currentData = activeTab === 'admins' ? admins : users;
    const filteredData = currentData.filter(item =>
        item.id.toString().includes(searchTerm) ||
        item.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Phân trang cho dữ liệu đã lọc
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentPageData = filteredData.slice(startIndex, startIndex + itemsPerPage);

    // Reset trang 1 khi thay đổi tab hoặc tìm kiếm
    useEffect(() => {
        setCurrentPage(1);
    }, [activeTab, searchTerm]);

    const isAdminUser = (user: UserType) => user.roles.some(r => r.name === 'ROLE_ADMIN');

    return (
        <div className="min-h-screen bg-gray-950 text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent mb-2">
                    Quản lý người dùng
                </h1>
                <p className="text-gray-400 mb-8">Quản lý Admin và người dùng hệ thống NFT Marketplace</p>

                <div className="flex gap-1 mb-8 border-b border-gray-800">
                    <button
                        onClick={() => setActiveTab('users')}
                        className={`pb-4 px-6 font-medium transition relative flex items-center gap-2 ${activeTab === 'users'
                            ? 'text-purple-400 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-1 after:bg-purple-400'
                            : 'text-gray-500 hover:text-gray-300'}`}
                    >
                        <User size={20} /> Danh sách User ({users.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('admins')}
                        className={`pb-4 px-6 font-medium transition relative flex items-center gap-2 ${activeTab === 'admins'
                            ? 'text-purple-400 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-1 after:bg-purple-400'
                            : 'text-gray-500 hover:text-gray-300'}`}
                    >
                        <Shield size={20} /> Danh sách Admin ({admins.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('create')}
                        className={`pb-4 px-6 font-medium transition relative flex items-center gap-2 ${activeTab === 'create'
                            ? 'text-purple-400 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-1 after:bg-purple-400'
                            : 'text-gray-500 hover:text-gray-300'}`}
                    >
                        <Plus size={20} /> Tạo tài khoản mới
                    </button>
                </div>

                {(activeTab === 'admins' || activeTab === 'users') && (
                    <div>
                        <div className="max-w-lg mb-8">
                            <div className="relative">
                                {/* <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} /> */}
                                <input
                                    type="text"
                                    placeholder="Tìm theo ID, username hoặc email..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-12 pr-6 py-4 bg-gray-900 border border-gray-800 rounded-xl focus:outline-none focus:border-purple-500 transition-colors"
                                />
                            </div>
                        </div>

                        {loading ? (
                            <div className="text-center py-20">
                                <Loader2 className="animate-spin mx-auto mb-4" size={48} />
                                <p>Đang tải dữ liệu...</p>
                            </div>
                        ) : error ? (
                            <div className="bg-red-900/30 border border-red-800 text-red-300 p-6 rounded-xl text-center mb-8">{error}</div>
                        ) : (
                            <div className="bg-gray-900/90 backdrop-blur border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
                                <div className="max-h-96 overflow-y-auto">
                                    <table className="w-full">
                                        <thead className="sticky top-0 bg-gray-800/95 backdrop-blur z-10 border-b border-gray-800">
                                            <tr>
                                                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">ID</th>
                                                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Tên</th>
                                                <th className="px-6 py-4 text-xs font-medium text-gray-400 uppercase">Email</th>
                                                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Bio</th>
                                                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Tham gia</th>
                                                <th className="px-6 py-4 text-right text-xs font-medium text-gray-400 uppercase">Hành động</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-800">
                                            {loading ? (
                                                <tr>
                                                    <td colSpan={6} className="text-center py-20">
                                                        <Loader2 className="animate-spin mx-auto mb-4" size={48} />
                                                        <p className="text-gray-400">Đang tải dữ liệu...</p>
                                                    </td>
                                                </tr>
                                            ) : filteredData.length === 0 ? (
                                                <tr>
                                                    <td colSpan={6} className="text-center py-16 text-gray-500">
                                                        {searchTerm ? "Không tìm thấy kết quả phù hợp" : "Chưa có dữ liệu người dùng"}
                                                    </td>
                                                </tr>
                                            ) : (
                                                <>
                                                    {/* Dòng dữ liệu thực tế - luôn đủ 10 dòng */}
                                                    {Array.from({ length: itemsPerPage }, (_, index) => {
                                                        const item = currentPageData[index];

                                                        if (item) {
                                                            return (
                                                                <tr
                                                                    key={item.id}
                                                                    onClick={() => openModal(item)}
                                                                    className="hover:bg-purple-900/20 cursor-pointer transition-all duration-200 group"
                                                                >
                                                                    <td className="px-6 py-5 text-sm text-gray-300 font-mono">#{item.id}</td>
                                                                    <td className="px-6 py-5">
                                                                        <div className="flex items-center gap-3">
                                                                            <div className={`h-9 w-9 rounded-full flex items-center justify-center ${isAdminUser(item)
                                                                                ? 'bg-gradient-to-br from-red-600 to-purple-600'
                                                                                : 'bg-gradient-to-br from-purple-600 to-pink-600'
                                                                                }`}>
                                                                                {isAdminUser(item) ? <Shield size={18} className="text-white" /> : <User size={18} className="text-white" />}
                                                                            </div>
                                                                            <div>
                                                                                <span className="font-medium text-white group-hover:text-purple-300">
                                                                                    {item.username}
                                                                                </span>
                                                                                {isAdminUser(item) && <span className="text-xs text-red-400 ml-2">(Admin)</span>}
                                                                            </div>
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-6 py-5 text-sm text-gray-400">{item.email}</td>
                                                                    <td className="px-6 py-5 text-sm text-gray-400 max-w-md truncate">
                                                                        {item.bio || <span className="italic text-gray-600">Chưa có bio</span>}
                                                                    </td>
                                                                    <td className="px-6 py-5 text-sm text-gray-400">{formatDate(item.createdAt)}</td>
                                                                    <td className="px-6 py-5 text-right">
                                                                        <button
                                                                            onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                                                                            className="text-red-400 hover:text-red-300 p-2 rounded-lg hover:bg-red-900/30 transition"
                                                                        >
                                                                            <Trash2 size={18} />
                                                                        </button>
                                                                    </td>
                                                                </tr>
                                                            );
                                                        }

                                                        // Dòng trống để giữ layout cố định
                                                        return (
                                                            <tr key={`empty-${index}`} className="h-20">
                                                                <td colSpan={6} className="px-6 py-5"></td>
                                                            </tr>
                                                        );
                                                    })}

                                                    {/* Phân trang - chỉ hiện khi có nhiều hơn 1 trang */}
                                                    {totalPages > 1 && (
                                                        <tr>
                                                            <td colSpan={6} className="py-4 bg-gray-900/90 border-t border-gray-800">
                                                                <div className="flex justify-center items-center gap-6">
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
                                                            </td>
                                                        </tr>
                                                    )}
                                                </>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'create' && (
                    <div className="max-w-2xl mx-auto">
                        <div className="bg-gray-900/90 backdrop-blur border border-gray-800 rounded-2xl p-8 shadow-2xl">
                            <h2 className="text-2xl font-bold mb-6 text-center">Tạo tài khoản mới</h2>
                            {createError && (
                                <div className="bg-red-900/30 border border-red-800 text-red-300 p-4 rounded-lg mb-6">{createError}</div>
                            )}
                            <form onSubmit={handleCreate} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Username</label>
                                    <input type="text" required value={createForm.username} onChange={e => setCreateForm(prev => ({ ...prev, username: e.target.value }))} className="w-full px-4 py-3 bg-transparent border border-gray-700 rounded-lg focus:outline-none focus:border-purple-500 transition" placeholder="admin123" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                                    <input type="email" required value={createForm.email} onChange={e => setCreateForm(prev => ({ ...prev, email: e.target.value }))} className="w-full px-4 py-3 bg-transparent border border-gray-700 rounded-lg focus:outline-none focus:border-purple-500 transition" placeholder="user@example.com" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Mật khẩu</label>
                                    <input type="password" required minLength={6} value={createForm.password} onChange={e => setCreateForm(prev => ({ ...prev, password: e.target.value }))} className="w-full px-4 py-3 bg-transparent border border-gray-700 rounded-lg focus:outline-none focus:border-purple-500 transition" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Vai trò</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        {loadingRoles ? <p>Đang tải vai trò...</p> : allRoles.map(role => (
                                            <label key={role.id} className="flex items-center gap-3 p-3 bg-gray-800 rounded-lg cursor-pointer hover:bg-gray-700 transition">
                                                <input type="radio" name="role" required checked={createForm.roleId === role.id} onChange={() => setCreateForm(prev => ({ ...prev, roleId: role.id }))} className="w-5 h-5 text-purple-600" />
                                                <span>{role.name.replace("ROLE_", "")}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex gap-4 pt-6">
                                    <button type="button" onClick={() => setActiveTab('users')} className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 rounded-xl font-medium transition">Hủy</button>
                                    <button type="submit" disabled={creating} className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-xl font-medium flex items-center justify-center gap-2 transition disabled:opacity-70">
                                        {creating ? <Loader2 className="animate-spin" size={20} /> : <Plus size={20} />} Tạo
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>

            {isModalOpen && selectedUser && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4" onClick={closeModal}>
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl max-w-lg w-full p-8 relative" onClick={e => e.stopPropagation()}>
                        <button onClick={closeModal} className="absolute top-6 right-6 text-gray-400 hover:text-white transition">
                            <X size={28} />
                        </button>

                        <div className="text-center mb-8">
                            <div className={`w-28 h-28 mx-auto rounded-full p-1 mb-6 ${isAdminUser(selectedUser) ? 'bg-gradient-to-br from-red-600 to-purple-600' : 'bg-gradient-to-br from-purple-600 to-pink-600'}`}>
                                <div className="w-full h-full rounded-full bg-gray-900 flex items-center justify-center">
                                    {isAdminUser(selectedUser) ? <Shield size={56} className="text-white" /> : <User size={56} className="text-purple-400" />}
                                </div>
                            </div>
                            <h2 className="text-3xl font-bold text-white">
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={editingData.username}
                                        onChange={e => setEditingData(prev => ({ ...prev, username: e.target.value }))}
                                        className="w-64 text-center bg-transparent border border-purple-500/50 rounded-xl px-4 py-2 text-2xl font-bold text-white focus:outline-none focus:border-purple-400"
                                        autoFocus
                                    />
                                ) : selectedUser.username}
                            </h2>
                            <p className="text-sm text-gray-500 mt-2">ID: {selectedUser.id} {isAdminUser(selectedUser) && '• Admin'}</p>
                        </div>

                        <div className="space-y-6 bg-gray-800/50 rounded-xl p-6">
                            <div className="flex items-center gap-4">
                                <Mail className="text-purple-400" size={22} />
                                {isEditing ? (
                                    <input
                                        type="email"
                                        value={editingData.email}
                                        onChange={e => setEditingData(prev => ({ ...prev, email: e.target.value }))}
                                        className="flex-1 bg-transparent border border-purple-500/50 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-400"
                                    />
                                ) : (
                                    <span className="text-gray-300">{selectedUser.email}</span>
                                )}
                            </div>

                            {selectedUser.walletAddress && (
                                <div className="flex items-center gap-4">
                                    <span className="text-purple-400 text-xs font-mono">WALLET</span>
                                    <span className="text-gray-400 text-sm font-mono truncate">{selectedUser.walletAddress}</span>
                                </div>
                            )}

                            <div className="flex gap-4">
                                <FileText className="text-purple-400 mt-1" size={22} />
                                <div>
                                    <p className="text-sm text-gray-500">Tiểu sử</p>
                                    <p className={selectedUser.bio ? "text-gray-300" : "text-gray-500 italic"}>
                                        {selectedUser.bio || "Chưa có tiểu sử"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 pt-4 border-t border-gray-700">
                                <Calendar className="text-purple-400" size={22} />
                                <span className="text-gray-400">Tham gia: {formatDate(selectedUser.createdAt)}</span>
                                {selectedUser.updatedAt && <span className="text-gray-500">• Cập nhật: {formatDate(selectedUser.updatedAt)}</span>}
                            </div>
                        </div>

                        <div className="flex gap-4 mt-8">
                            {isEditing ? (
                                <>
                                    <button
                                        onClick={() => { setIsEditing(false); setEditingData({ username: selectedUser.username, email: selectedUser.email }); }}
                                        className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 rounded-xl font-medium flex items-center justify-center gap-2"
                                    >
                                        <XCircle size={20} /> Hủy
                                    </button>
                                    <button
                                        onClick={handleSave}
                                        disabled={saving}
                                        className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-xl font-medium flex items-center justify-center gap-2 disabled:opacity-70"
                                    >
                                        {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                                        Lưu
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button
                                        onClick={() => setIsEditing(true)}
                                        className="flex-1 py-3 bg-gray-800 hover:bg-gray-700 rounded-xl font-medium flex items-center justify-center gap-2"
                                    >
                                        <Edit2 size={20} /> Chỉnh sửa
                                    </button>
                                    <button
                                        onClick={() => handleDelete(selectedUser.id)}
                                        disabled={deleting}
                                        className="flex-1 py-3 bg-red-600 hover:bg-red-700 rounded-xl font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                                    >
                                        {deleting ? <Loader2 className="animate-spin" size={20} /> : <Trash2 size={20} />}
                                        Xóa tài khoản
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}