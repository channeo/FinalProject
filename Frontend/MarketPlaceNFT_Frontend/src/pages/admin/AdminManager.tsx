import React, { useEffect, useState } from 'react';
import {
    Trash2, X, User, Mail, FileText, Calendar, Loader2, Edit2, Save, XCircle, Plus, Shield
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

export default function AdminManager() {
    const [activeTab, setActiveTab] = useState<'list' | 'create'>('list');
    const [admins, setAdmins] = useState<UserType[]>([]);
    const [allRoles, setAllRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingRoles, setLoadingRoles] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

    // Modal
    const [selectedAdmin, setSelectedAdmin] = useState<UserType | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingUser, setEditingUser] = useState({ username: '', email: '' });
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    // Create form
    const [createForm, setCreateForm] = useState({
        username: '',
        email: '',
        password: '',
        roleId: null as number | null
    });
    const [creating, setCreating] = useState(false);
    const [createError, setCreateError] = useState<string | null>(null);

    const fetchAdmins = async () => {
        try {
            setLoading(true);
            setError(null);
            const token = getAuthToken();
            if (!token) throw new Error("Chưa đăng nhập");

            const response = await axios.get<UserType[]>(API_BASE, {
                headers: { Authorization: `Bearer ${token}` },
            });

            const adminUsers = response.data.filter(user =>
                user.roles.some(role => role.name === 'ROLE_ADMIN')
            );
            setAdmins(adminUsers);
        } catch (err: any) {
            setError("Không thể tải danh sách admin: " + (err.response?.data?.message || err.message));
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
        fetchAdmins();
        fetchRoles();
    }, []);

    // XÓA
    const handleDelete = async (userId: number) => {
        if (!confirm("Xác nhận xóa admin này? Không thể hoàn tác!")) return;
        try {
            setDeleting(true);
            const token = getAuthToken();
            await axios.delete(`${API_BASE}/${userId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setAdmins(prev => prev.filter(u => u.id !== userId));
            alert("Xóa admin thành công!");
            closeModal();
        } catch (err: any) {
            alert("Xóa thất bại: " + (err.response?.data?.message || "Lỗi server"));
        } finally {
            setDeleting(false);
        }
    };

    // SỬA
    const handleSave = async () => {
        if (!selectedAdmin) return;
        if (!editingUser.username.trim() || !editingUser.email.trim()) {
            alert("Username và Email không được để trống!");
            return;
        }
        try {
            setSaving(true);
            const token = getAuthToken();
            const res = await axios.put(`${API_BASE}/${selectedAdmin.id}`, {
                username: editingUser.username,
                email: editingUser.email,
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
            });

            // Cập nhật trong danh sách
            setAdmins(prev => prev.map(u =>
                u.id === selectedAdmin.id
                    ? { ...u, ...res.data }
                    : u
            ));

            // Cập nhật trong modal
            setSelectedAdmin(prev => prev ? { ...prev, ...res.data } : null);

            setIsEditing(false);
            alert("Cập nhật thành công!");
        } catch (err: any) {
            alert("Lỗi: " + (err.response?.data?.message || "Cập nhật thất bại"));
        } finally {
            setSaving(false);
        }
    };

    // TẠO MỚI
    const handleCreateAdmin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!createForm.username || !createForm.email || !createForm.password) {
            setCreateError("Vui lòng điền đầy đủ thông tin");
            return;
        }
        if (!createForm.roleId) {
            setCreateError("Chọn một vai trò");
            return;
        }

        try {
            setCreating(true);
            setCreateError(null);
            const token = getAuthToken();

            const selectedRoleNames = allRoles
                .filter(r => r.id === createForm.roleId)
                .map(r => r.name.replace("ROLE_", "").toLowerCase()); // "admin", "mod", ...

            await axios.post('/api/auth/signup', {
                username: createForm.username,
                email: createForm.email,
                passwordHash: createForm.password,
                role: selectedRoleNames
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            alert("Tạo admin thành công!");
            setCreateForm({ username: '', email: '', password: '', roleId: null });
            fetchAdmins();
            setActiveTab('list');
        } catch (err: any) {
            setCreateError(err.response?.data?.message || "Tạo thất bại");
        } finally {
            setCreating(false);
        }
    };

    const openModal = (user: UserType) => {
        setSelectedAdmin(user);
        setEditingUser({ username: user.username, email: user.email });
        setIsEditing(false);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedAdmin(null);
        setIsEditing(false);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('vi-VN', {
            year: 'numeric', month: 'short', day: 'numeric'
        });
    };

    const filteredAdmin = admins.filter(admin =>
        admin.id.toString().includes(searchTerm) ||
        admin.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.email.toLowerCase().includes(searchTerm.toLowerCase())
    );


    // Fix overlay (giữ nguyên)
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

    return (
        <div className="min-h-screen bg-gray-950 text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent mb-2">
                    Admin Manager
                </h1>
                <p className="text-gray-400 mb-8">Quản lý tài khoản Admin của hệ thống NFT Marketplace</p>

                {/* Tabs */}
                <div className="flex gap-4 mb-8 border-b border-gray-800">
                    <button
                        onClick={() => setActiveTab('list')}
                        className={`pb-4 px-6 font-medium transition relative ${activeTab === 'list'
                            ? 'text-purple-400 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-1 after:bg-purple-400'
                            : 'text-gray-500 hover:text-gray-300'}`}
                    >
                        <Shield className="inline mr-2" size={20} /> Danh sách Admin
                    </button>
                    <button
                        onClick={() => setActiveTab('create')}
                        className={`pb-4 px-6 font-medium transition relative ${activeTab === 'create'
                            ? 'text-purple-400 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-1 after:bg-purple-400'
                            : 'text-gray-500 hover:text-gray-300'}`}
                    >
                        <Plus className="inline mr-2" size={20} /> Tạo User mới
                    </button>
                </div>

                {/* TAB: List All Admins */}
                {activeTab === 'list' && (
                    <div>
                        <div className="max-w-lg mb-8">
                            <div className="relative">
                                {/* <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={20} /> */}
                                <input
                                    type="text"
                                    placeholder="Tìm theo id, username hoặc email..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-12 pr-6 py-4 bg-gray-900 border border-gray-800 rounded-xl focus:outline-none focus:border-purple-500 transition-colors"
                                />
                            </div>
                        </div>
                        {loading ? (
                            <div className="text-center py-20">
                                <Loader2 className="animate-spin mx-auto mb-4" size={48} />
                                <p>Đang tải danh sách admin...</p>
                            </div>
                        ) : error ? (
                            <div className="bg-red-900/30 border border-red-800 text-red-300 p-6 rounded-xl text-center mb-8">
                                {error}
                            </div>
                        ) : (
                            <div className="bg-gray-900/90 backdrop-blur border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
                                <div className="max-h-96 overflow-y-auto">
                                    <table className="w-full">
                                        <thead className="sticky top-0 bg-gray-800/95 backdrop-blur z-10 border-b border-gray-800">
                                            <tr>
                                                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">ID</th>
                                                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Username</th>
                                                <th className="px-6 py-4 text-xs font-medium text-gray-400 uppercase">Email</th>
                                                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Bio</th>
                                                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Ngày tham gia</th>
                                                <th className="px-6 py-4 text-right text-xs font-medium text-gray-400 uppercase">Hành động</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-800">
                                            {filteredAdmin.map((admin) => (
                                                <tr key={admin.id} onClick={() => openModal(admin)}
                                                    className="hover:bg-purple-900/20 cursor-pointer transition-all duration-200 group">
                                                    <td className="px-6 py-5 text-sm text-gray-300 font-mono">#{admin.id}</td>
                                                    <td className="px-6 py-5">
                                                        <div className="flex items-center gap-3">
                                                            <div className="h-9 rounded-full bg-gradient-to-br from-red-600 to-purple-600 flex items-center justify-center">
                                                                <Shield size={18} className="text-white" />
                                                            </div>
                                                            <span className="font-medium text-white group-hover:text-purple-300">
                                                                {admin.username} <span className="text-xs text-red-400">(Admin)</span>
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5 text-sm text-gray-400">{admin.email}</td>
                                                    <td className="px-6 py-5 text-sm text-gray-400 max-w-md truncate">
                                                        {admin.bio || <span className="italic text-gray-600">Chưa có bio</span>}
                                                    </td>
                                                    <td className="px-6 py-5 text-sm text-gray-400">{formatDate(admin.createdAt)}</td>
                                                    <td className="px-6 py-5 text-right">
                                                        <button onClick={(e) => { e.stopPropagation(); handleDelete(admin.id); }}
                                                            className="text-red-400 hover:text-red-300 p-2 rounded-lg hover:bg-red-900/30 transition">
                                                            <Trash2 size={18} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {Array.from({ length: Math.max(0, 6 - filteredAdmin.length) }, (_, i) => (
                                                <tr key={`padding-${i}`} className="h-20"><td colSpan={7} className="px-6 py-5"></td></tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    {admins.length === 0 && (
                                        <div className="text-center py-16 text-gray-500">
                                            Chưa có Admin nào trong hệ thống
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* TAB: Create New Admin */}
                {activeTab === 'create' && (
                    <div className="max-w-2xl mx-auto">
                        <div className="bg-gray-900/90 backdrop-blur border border-gray-800 rounded-2xl p-8 shadow-2xl">
                            <h2 className="text-2xl font-bold mb-6 text-center">Tạo tài khoản mới</h2>

                            {createError && (
                                <div className="bg-red-900/30 border border-red-800 text-red-300 p-4 rounded-lg mb-6">
                                    {createError}
                                </div>
                            )}

                            <form onSubmit={handleCreateAdmin} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Username</label>
                                    <input
                                        type="text"
                                        value={createForm.username}
                                        onChange={(e) => setCreateForm(prev => ({ ...prev, username: e.target.value }))}
                                        className="w-full px-4 py-3 bg-transparent border border-gray-700 rounded-lg focus:outline-none focus:border-purple-500 transition"
                                        placeholder="admin123"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                                    <input
                                        type="email"
                                        value={createForm.email}
                                        onChange={(e) => setCreateForm(prev => ({ ...prev, email: e.target.value }))}
                                        className="w-full px-4 py-3 bg-transparent border border-gray-700 rounded-lg focus:outline-none focus:border-purple-500 transition"
                                        placeholder="admin@solana.com"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Mật khẩu</label>
                                    <input
                                        type="password"
                                        value={createForm.password}
                                        onChange={(e) => setCreateForm(prev => ({ ...prev, password: e.target.value }))}
                                        className="w-full px-4 py-3 bg-transparent border border-gray-700 rounded-lg focus:outline-none focus:border-purple-500 transition"
                                        placeholder="••••••••"
                                        required
                                        minLength={6}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Vai trò (chỉ chọn một)</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        {loadingRoles ? (
                                            <p>Đang tải vai trò...</p>
                                        ) : allRoles.map(role => (
                                            <label key={role.id} className="flex items-center gap-3 p-3 bg-gray-800 rounded-lg cursor-pointer hover:bg-gray-700 transition">
                                                <input
                                                    type="radio"
                                                    name="role"
                                                    checked={createForm.roleId === role.id}
                                                    onChange={() => {
                                                        setCreateForm(prev => ({
                                                            ...prev,
                                                            roleId: role.id
                                                        }));
                                                    }}
                                                    className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500"
                                                />
                                                <span>{role.name.replace("ROLE_", "")}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex gap-4 pt-6">
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('list')}
                                        className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 rounded-xl font-medium transition"
                                    >
                                        Hủy
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={creating}
                                        className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-xl font-medium flex items-center justify-center gap-2 transition disabled:opacity-70"
                                    >
                                        {creating ? <Loader2 className="animate-spin" size={20} /> : <Plus size={20} />}
                                        Tạo
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>

            {/* ==================== MODAL CHI TIẾT ADMIN (ĐÃ SỬA) ==================== */}
            {isModalOpen && selectedAdmin && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4" onClick={closeModal}>
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl max-w-lg w-full p-8 relative animate-in fade-in zoom-in duration-300"
                        onClick={(e) => e.stopPropagation()}>

                        <button onClick={closeModal} className="absolute top-6 right-6 text-gray-400 hover:text-white transition">
                            <X size={28} />
                        </button>

                        <div className="text-center mb-8">
                            <div className="w-28 h-28 mx-auto rounded-full bg-gradient-to-br from-red-600 to-purple-600 p-1 mb-6">
                                <div className="w-full h-full rounded-full bg-gray-900 flex items-center justify-center">
                                    <Shield size={56} className="text-white" />
                                </div>
                            </div>
                            <div className="flex justify-center">
                                <h2 className="text-3xl font-bold text-white">
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            value={editingUser.username}
                                            onChange={(e) => setEditingUser(prev => ({ ...prev, username: e.target.value }))}
                                            className="w-64 text-center bg-transparent border border-purple-500/50 rounded-xl px-4 py-2 text-2xl font-bold text-white focus:outline-none focus:border-purple-400"
                                            autoFocus
                                        />
                                    ) : selectedAdmin.username}
                                </h2>
                            </div>
                            <p className="text-sm text-gray-500 mt-2">ID: {selectedAdmin.id} • Admin</p>
                        </div>

                        <div className="space-y-6 bg-gray-800/50 rounded-xl p-6">
                            <div className="flex items-center gap-4">
                                <Mail className="text-purple-400" size={22} />
                                {isEditing ? (
                                    <input
                                        type="email"
                                        value={editingUser.email}
                                        onChange={(e) => setEditingUser(prev => ({ ...prev, email: e.target.value }))}
                                        className="flex-1 bg-transparent border border-purple-500/50 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-400"
                                    />
                                ) : (
                                    <span className="text-gray-300">{selectedAdmin.email}</span>
                                )}
                            </div>

                            {selectedAdmin.walletAddress && (
                                <div className="flex items-center gap-4">
                                    <span className="text-purple-400 text-xs font-mono">WALLET</span>
                                    <span className="text-gray-400 text-sm font-mono truncate">{selectedAdmin.walletAddress}</span>
                                </div>
                            )}

                            <div className="flex gap-4">
                                <FileText className="text-purple-400 mt-1" size={22} />
                                <div>
                                    <p className="text-sm text-gray-500">Tiểu sử</p>
                                    <p className={selectedAdmin.bio ? "text-gray-300" : "text-gray-500 italic"}>
                                        {selectedAdmin.bio || "Chưa có tiểu sử"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 pt-4 border-t border-gray-700">
                                <Calendar className="text-purple-400" size={22} />
                                <span className="text-gray-400">Tham gia: {formatDate(selectedAdmin.createdAt)}</span>
                                {selectedAdmin.updatedAt && (
                                    <span className="text-gray-500">• Cập nhật: {formatDate(selectedAdmin.updatedAt)}</span>
                                )}
                            </div>
                        </div>

                        <div className="flex gap-4 mt-8">
                            {isEditing ? (
                                <>
                                    <button
                                        onClick={() => { setIsEditing(false); setEditingUser({ username: selectedAdmin.username, email: selectedAdmin.email }); }}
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
                                        onClick={() => handleDelete(selectedAdmin.id)}
                                        disabled={deleting}
                                        className="flex-1 py-3 bg-red-600 hover:bg-red-700 rounded-xl font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                                    >
                                        {deleting ? <Loader2 className="animate-spin" size={20} /> : <Trash2 size={20} />}
                                        Xóa Admin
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