import React, { useEffect, useState } from 'react';
import {
    Trash2, X, User, Mail, FileText, Calendar, Search, Loader2, Edit2, Save, XCircle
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

const getAuthToken = () => {
    return localStorage.getItem('token') || '';
};

export default function UserManager() {
    const [users, setUsers] = useState<UserType[]>([]);
    const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);

    // Thêm state cho edit mode
    const [isEditing, setIsEditing] = useState(false);
    const [editingUser, setEditingUser] = useState({ username: '', email: '' });
    const [saving, setSaving] = useState(false);

    // Fetch danh sách user
    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError(null);

            const token = getAuthToken();
            if (!token) {
                setError("Chưa đăng nhập! Vui lòng login để xem danh sách user.");
                setLoading(false);
                return;
            }

            const response = await axios.get<UserType[]>(API_BASE, {
                headers: { Authorization: `Bearer ${token}` },
            });

            const filtered = response.data.filter(user =>
                user.roles.some(role => role.name === 'ROLE_USER')
            );

            setUsers(filtered);
        } catch (err: any) {
            console.error("Lỗi khi fetch users:", err);
            if (err.response?.status === 401 || err.response?.status === 403) {
                setError("Phiên đăng nhập hết hạn hoặc không có quyền truy cập.");
            } else {
                setError("Không thể tải danh sách người dùng. Vui lòng thử lại.");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // Xóa user
    const handleDelete = async (userId: number) => {
        if (!window.confirm("Xác nhận xóa người dùng này? Không thể hoàn tác!")) return;

        try {
            setDeleting(true);
            const token = getAuthToken();

            await axios.delete(`${API_BASE}/${userId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            setUsers(prev => prev.filter(u => u.id !== userId));
            alert("Xóa người dùng thành công!");
            closeModal();
        } catch (err: any) {
            alert("Xóa thất bại: " + (err.response?.data?.message || "Lỗi không xác định"));
        } finally {
            setDeleting(false);
        }
    };

    // Cập nhật user
    const handleSave = async () => {
        if (!selectedUser) return;

        if (!editingUser.username.trim() || !editingUser.email.trim()) {
            alert("Username và Email không được để trống!");
            return;
        }

        try {
            setSaving(true);
            const token = getAuthToken();

            const response = await axios.put(`${API_BASE}/${selectedUser.id}`, {
                username: editingUser.username,
                email: editingUser.email,
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
            });

            // Cập nhật lại danh sách users
            setUsers(prev => prev.map(u =>
                u.id === selectedUser.id
                    ? { ...u, username: response.data.username, email: response.data.email }
                    : u
            ));

            // Cập nhật selectedUser
            setSelectedUser(prev => prev ? { ...prev, username: response.data.username, email: response.data.email } : null);

            setIsEditing(false);
            alert("Cập nhật thông tin thành công!");
        } catch (err: any) {
            const msg = err.response?.data?.message || "Cập nhật thất bại. Có thể email đã tồn tại.";
            alert("Lỗi: " + msg);
        } finally {
            setSaving(false);
        }
    };

    // Mở modal + khởi tạo edit form
    const openModal = (user: UserType) => {
        setSelectedUser(user);
        setEditingUser({ username: user.username, email: user.email });
        setIsEditing(false); // bắt đầu ở chế độ xem
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedUser(null);
        setIsEditing(false);
    };

    const startEditing = () => {
        setIsEditing(true);
    };

    const cancelEditing = () => {
        if (selectedUser) {
            setEditingUser({ username: selectedUser.username, email: selectedUser.email });
        }
        setIsEditing(false);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('vi-VN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    // Lọc tìm kiếm
    const filteredUsers = users.filter(user =>
        user.id.toString().includes(searchTerm) ||
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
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
        <>
            <div className="min-h-screen bg-gray-950 text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent mb-2">
                        User Manager
                    </h1>
                    <p className="text-gray-400 mb-8">Quản lý người dùng hệ thống NFT Marketplace</p>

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

                    {loading && (
                        <div className="text-center py-20">
                            <Loader2 className="animate-spin mx-auto mb-4" size={48} />
                            <p>Đang tải danh sách người dùng...</p>
                        </div>
                    )}

                    {error && (
                        <div className="bg-red-900/30 border border-red-800 text-red-300 p-6 rounded-xl text-center mb-8">
                            {error}
                        </div>
                    )}

                    {!loading && !error && (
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
                                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Ngày cập nhật</th>
                                            <th className="px-6 py-4 text-right text-xs font-medium text-gray-400 uppercase">Hành động</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-800">
                                        {filteredUsers.map((user) => (
                                            <tr key={user.id} onClick={() => openModal(user)} className="hover:bg-purple-900/20 cursor-pointer transition-all duration-200 group">
                                                <td className="px-6 py-5 text-sm text-gray-300 font-mono">#{user.id}</td>
                                                <td className="px-6 py-5">
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-9 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center flex-shrink-0">
                                                            <User size={18} className="text-white" />
                                                        </div>
                                                        <span className="font-medium text-white group-hover:text-purple-300">{user.username}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-5 text-sm text-gray-400">{user.email}</td>
                                                <td className="px-6 py-5 text-sm text-gray-400 max-w-md truncate">
                                                    {user.bio || <span className="italic text-gray-600">Chưa có bio</span>}
                                                </td>
                                                <td className="px-6 py-5 text-sm text-gray-400">{formatDate(user.createdAt)}</td>
                                                <td className="px-6 py-5 text-sm text-gray-400">
                                                    {user.updatedAt ? formatDate(user.updatedAt) : <span className="italic text-gray-600">Chưa cập nhật</span>}
                                                </td>
                                                <td className="px-6 py-5 text-right">
                                                    <button onClick={(e) => { e.stopPropagation(); handleDelete(user.id); }} disabled={deleting}
                                                        className="text-red-400 hover:text-red-300 p-2 rounded-lg hover:bg-red-900/30 transition disabled:opacity-50">
                                                        {deleting ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {Array.from({ length: Math.max(0, 6 - filteredUsers.length) }, (_, i) => (
                                            <tr key={`padding-${i}`} className="h-20"><td colSpan={7} className="px-6 py-5"></td></tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {filteredUsers.length === 0 && !loading && (
                                <div className="text-center py-16 text-gray-500">Không tìm thấy người dùng nào</div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* MODAL - Hiển thị + edit thông tin */}
            {isModalOpen && selectedUser && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4" onClick={closeModal}>
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl max-w-lg w-full p-8 relative animate-in fade-in zoom-in duration-300"
                        onClick={(e) => e.stopPropagation()}>

                        <button onClick={closeModal} className="absolute top-6 right-6 text-gray-400 hover:text-white transition">
                            <X size={28} />
                        </button>

                        <div className="text-center mb-8">
                            <div className="w-28 h-28 mx-auto rounded-full bg-gradient-to-br from-purple-600 to-pink-600 p-1 mb-6">
                                <div className="w-full h-full rounded-full bg-gray-900 flex items-center justify-center">
                                    <User size={56} className="text-purple-400" />
                                </div>
                            </div>
                            <div className="flex justify-center">
                                <h2 className="text-3xl font-bold text-white inline-block">
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            value={editingUser.username}
                                            onChange={(e) => setEditingUser(prev => ({ ...prev, username: e.target.value }))}
                                            className="w-64 max-w-full text-center text-2xl font-bold bg-transparent border border-purple-500/50 
                                                rounded-xl px-6 py-3 text-white placeholder-gray-500
                                                focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/30
                                                autofill:bg-transparent autofill:text-white
                                                [-webkit-text-fill-color:white] [-webkit-box-shadow:0_0_0_0_1000px_transparent_inset]
                                                transition-all duration-200"
                                            placeholder="Nhập username..."
                                            autoFocus
                                            style={{ background: 'transparent' }}
                                        />
                                    ) : (
                                        selectedUser.username
                                    )}
                                </h2>
                            </div>
                            <p className="text-sm text-gray-500 mt-2">ID: {selectedUser.id}</p>
                        </div>

                        <div className="space-y-6 bg-gray-800/50 rounded-xl p-6">
                            <div className="flex items-center gap-4">
                                <Mail className="text-purple-400 flex-shrink-0" size={22} />
                                {isEditing ? (
                                    <input
                                        type="email"
                                        value={editingUser.email}
                                        onChange={(e) => setEditingUser(prev => ({ ...prev, email: e.target.value }))}
                                        className="flex-1 bg-transparent border border-purple-500/50 rounded-lg px-4 py-3 
                                            text-white placeholder-gray-500
                                            focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/30
                                            autofill:bg-transparent autofill:text-white
                                            [-webkit-text-fill-color:white] [-webkit-box-shadow:0_0_0_0_1000px_transparent_inset]"
                                        placeholder="nhap@email.com"
                                        style={{ background: 'transparent' }}
                                    />
                                ) : (
                                    <span className="text-gray-300 truncate">{selectedUser.email}</span>
                                )}
                            </div>

                            {selectedUser.walletAddress && (
                                <div className="flex items-center gap-4">
                                    <div className="text-purple-400 font-mono text-xs">WALLET</div>
                                    <span className="text-gray-400 text-sm font-mono truncate max-w-xs">
                                        {selectedUser.walletAddress}
                                    </span>
                                </div>
                            )}

                            <div className="flex gap-4">
                                <FileText className="text-purple-400 mt-1" size={22} />
                                <div className="flex-1">
                                    <p className="text-sm text-gray-500 mb-1">Tiểu sử</p>
                                    <p className={selectedUser.bio ? "text-gray-300" : "text-gray-500 italic"}>
                                        {selectedUser.bio || "Người dùng chưa viết tiểu sử"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 pt-4 border-t border-gray-700">
                                <Calendar className="text-purple-400" size={22} />
                                <span className="text-gray-400">
                                    Tham gia: {formatDate(selectedUser.createdAt)}
                                </span>
                            </div>
                        </div>

                        {/* Nút hành động */}
                        <div className="flex gap-4 mt-8">
                            {isEditing ? (
                                <>
                                    <button
                                        onClick={cancelEditing}
                                        className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 rounded-xl font-medium transition flex items-center justify-center gap-2"
                                    >
                                        <XCircle size={20} /> Hủy
                                    </button>
                                    <button
                                        onClick={handleSave}
                                        disabled={saving}
                                        className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-xl font-medium flex items-center justify-center gap-2 transition disabled:opacity-70"
                                    >
                                        {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                                        Lưu thay đổi
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button
                                        onClick={startEditing}
                                        className="flex-1 py-3 bg-gray-800 hover:bg-gray-700 rounded-xl font-medium transition flex items-center justify-center gap-2"
                                    >
                                        <Edit2 size={20} /> Chỉnh sửa
                                    </button>
                                    <button
                                        onClick={() => handleDelete(selectedUser.id)}
                                        disabled={deleting}
                                        className="flex-1 py-3 bg-red-600 hover:bg-red-700 rounded-xl font-medium flex items-center justify-center gap-2 transition disabled:opacity-50"
                                    >
                                        {deleting ? <Loader2 size={20} className="animate-spin" /> : <Trash2 size={20} />}
                                        Xóa người dùng
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}