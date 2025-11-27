// ProfilePage.tsx
import React, { useState, useEffect, type ChangeEvent } from "react";
import { FaCamera, FaEdit, FaTimes, FaSave, FaUser, FaEnvelope, FaPen } from "react-icons/fa";
import api from "../../api/axiosInstance";
import DefaultAvatar from "../../assets/user_img.webp";

interface UserProfile {
    username: string;
    email: string;
    bio: string | null;
    avatarUrl: string | null;
    walletAddress?: string;
}

const ProfilePage: React.FC = () => {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const [editForm, setEditForm] = useState({
        username: "",
        bio: "",
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const [avatarPreview, setAvatarPreview] = useState<string>("");

    // Lấy userId từ localStorage (lưu lúc login)
    const getCurrentUserId = (): number | null => {
        const userStr = localStorage.getItem("user");
        if (!userStr) return null;
        try {
            const user = JSON.parse(userStr);
            return user.id || null;
        } catch {
            return null;
        }
    };

    // Gọi API lấy profile
    const fetchProfile = async () => {
        const userId = getCurrentUserId();
        if (!userId) {
            setError("Không tìm thấy thông tin người dùng. Vui lòng đăng nhập lại.");
            setLoading(false);
            return;
        }

        try {
            const response = await api.get<UserProfile>(`/api/users/${userId}/profile`);
            const data = response.data;

            setProfile(data);
            setEditForm({
                username: data.username || "",
                bio: data.bio || "",
                currentPassword: "",
                newPassword: "",
                confirmPassword: "",
            });
            setAvatarPreview(data.avatarUrl || "");
        } catch (err: any) {
            console.error("Lỗi khi lấy profile:", err);
            if (err.response?.status === 401) {
                localStorage.clear();
                window.location.href = "/login";
            } else {
                setError("Không thể tải thông tin cá nhân. Vui lòng thử lại.");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const previewUrl = URL.createObjectURL(file);
            setAvatarPreview(previewUrl);
            // TODO: sau này upload file lên backend
        }
    };

    const handleSave = () => {
        if (editForm.newPassword && editForm.newPassword !== editForm.confirmPassword) {
            alert("Mật khẩu xác nhận không khớp!");
            return;
        }
        // TODO: Gọi PUT /api/users/{id}/profile để lưu
        alert("Đã lưu thành công! (sẽ làm thật sau)");
        setIsEditModalOpen(false);
    };

    if (loading) {
        return (
            <div className="pt-20 min-h-screen flex items-center justify-center text-white text-2xl">
                Đang tải thông tin...
            </div>
        );
    }

    if (error || !profile) {
        return (
            <div className="pt-20 min-h-screen flex items-center justify-center text-red-400 text-xl">
                {error || "Không thể tải thông tin"}
            </div>
        );
    }

    const displayAvatar = avatarPreview || profile?.avatarUrl || DefaultAvatar;

    return (
        <main
            className="pt-20 min-h-screen text-gray-100"
            style={{
                background:
                    "radial-gradient(1200px 600px at 10% 10%, rgba(125,61,254,0.08), transparent), linear-gradient(180deg,#0f0d10,#211b20 60%)",
            }}
        >
            <div className="mx-auto max-w-6xl px-6 py-12">
                <h1 className="text-4xl sm:text-5xl font-extrabold text-white text-center mb-4">
                    Personal profile
                </h1>
                <p className="text-center text-white/70 mb-12">Your account information</p>

                <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-3">
                        {/* AVATAR */}
                        <div className="relative bg-gradient-to-br from-purple-900/40 via-black/80 to-blue-900/40 p-8 lg:p-12 flex flex-col items-center justify-center">
                            <div className="relative group justify-center">
                                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-purple-600/50 to-pink-600/50 blur-3xl scale-95 group-hover:scale-110 transition-transform duration-700"></div>
                                <img
                                    src={displayAvatar}
                                    alt="Avatar"
                                    className="relative w-80 h-80 lg:w-96 lg:h-96 xl:w-[420px] xl:h-[420px] rounded-full object-cover border-8 border-white/20 shadow-2xl transition-all duration-500 group-hover:scale-105"
                                />
                            </div>
                            <h2 className="mt-8 text-4xl font-bold text-white">{profile.username}</h2>
                            <p className="text-2xl text-purple-400">@{profile.username.toLowerCase()}</p>
                        </div>

                        {/* THÔNG TIN */}
                        <div className="lg:col-span-2 p-10 lg:p-16">
                            <div className="max-w-2xl mx-auto space-y-10">
                                <div>
                                    <label className="flex items-center gap-3 text-purple-400 text-sm font-medium mb-2">
                                        <FaUser className="text-lg" /> Username
                                    </label>
                                    <input
                                        type="text"
                                        value={profile.username}
                                        readOnly
                                        className="w-full px-6 py-4 bg-white/10 border border-white/20 rounded-2xl text-white text-xl font-medium cursor-not-allowed opacity-80"
                                    />
                                </div>

                                <div>
                                    <label className="flex items-center gap-3 text-purple-400 text-sm font-medium mb-2 mt-3">
                                        <FaEnvelope className="text-lg" /> Email
                                    </label>
                                    <input
                                        type="email"
                                        value={profile.email}
                                        readOnly
                                        className="w-full px-6 py-4 bg-white/10 border border-white/20 rounded-2xl text-white text-lg cursor-not-allowed opacity-80"
                                    />
                                </div>

                                <div>
                                    <label className="flex items-center gap-3 text-purple-400 text-sm font-medium mb-2 mt-3">
                                        <FaPen className="text-lg" /> Bio
                                    </label>
                                    <textarea
                                        value={profile.bio || "Chưa có tiểu sử"}
                                        readOnly
                                        rows={5}
                                        className="w-full px-6 py-5 bg-white/10 border border-white/20 rounded-2xl text-white text-lg leading-relaxed resize-none cursor-not-allowed opacity-60"
                                    />
                                </div>

                                <div className="pt-6">
                                    <button
                                        onClick={() => setIsEditModalOpen(true)}
                                        className="px-12 py-5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold text-xl rounded-full transition-all transform hover:scale-110 shadow-2xl shadow-purple-600/50 flex items-center gap-4"
                                    >
                                        <FaEdit className="text-2xl" />
                                        Edit Profile
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* MODAL EDIT */}
            {isEditModalOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-center justify-center p-4">
                    <div className="bg-white/5 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl max-w-4xl w-full overflow-hidden">
                        <div className="p-8">
                            <div className="flex justify-between items-center mb-8">
                                <h2 className="text-3xl font-bold text-white">Edit profile</h2>
                                <button onClick={() => setIsEditModalOpen(false)} className="text-white/60 hover:text-white text-3xl">
                                    <FaTimes />
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                <div className="flex flex-col items-center">
                                    <label className="relative cursor-pointer group">
                                        <img
                                            src={avatarPreview || displayAvatar}
                                            alt="Preview"
                                            className="w-32 h-32 rounded-full object-cover border-4 border-purple-500 shadow-xl"
                                        />
                                        <div className="absolute inset-0 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                                            <FaCamera className="text-4xl text-white" />
                                        </div>
                                        <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                                    </label>
                                    <p className="mt-4 text-white/70 text-sm">Nhấp để đổi avatar</p>
                                </div>

                                <div className="md:col-span-2 space-y-6">
                                    <input
                                        type="text"
                                        value={editForm.username}
                                        onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:border-purple-400 focus:outline-none transition text-lg"
                                        placeholder="Tên người dùng"
                                    />

                                    <textarea
                                        rows={4}
                                        value={editForm.bio}
                                        onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:border-purple-400 focus:outline-none transition resize-none text-base"
                                        placeholder="Tiểu sử..."
                                    />

                                    <div className="pt-4 border-t border-white/10">
                                        <p className="text-white/70 text-sm mb-3">Đổi mật khẩu (để trống nếu không đổi)</p>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                            <input type="password" placeholder="Mật khẩu hiện tại" className="px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white text-sm" />
                                            <input type="password" placeholder="Mật khẩu mới" className="px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white text-sm" />
                                            <input type="password" placeholder="Xác nhận" className="px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white text-sm" />
                                        </div>
                                    </div>

                                    <div className="flex gap-4 pt-4">
                                        <button
                                            onClick={handleSave}
                                            className="flex-1 py-3.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-xl transition flex items-center justify-center gap-2"
                                        >
                                            <FaSave className="text-lg" />
                                            Lưu thay đổi
                                        </button>
                                        <button
                                            onClick={() => setIsEditModalOpen(false)}
                                            className="flex-1 py-3.5 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl transition border border-white/20"
                                        >
                                            Hủy
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
};

export default ProfilePage;