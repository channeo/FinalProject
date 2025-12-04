import React, { useState, useEffect, type ChangeEvent } from "react";
import { FaCamera, FaEdit, FaTimes, FaSave, FaUser, FaEnvelope, FaPen } from "react-icons/fa";
import api from "../../api/axiosInstance";
import DefaultAvatar from "../../assets/user_img.webp";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

interface NftSummary {
    id: number;
    name: string;
    imageUrl: string;
    price: number | null;
    ownerWallet: string | null;
    category: string[];
}

interface UserProfile {
    username: string;
    email: string;
    bio: string | null;
    avatarUrl: string | null;
    // walletAddress?: string;
    ownedNfts: NftSummary[];
}

const ProfilePage: React.FC = () => {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [selectedNft, setSelectedNft] = useState<NftSummary | null>(null);

    const [editForm, setEditForm] = useState({
        username: "",
        bio: "",
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const [errors, setErrors] = useState({
        username: "",
        bio: "",
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string>("");

    // Lấy userId từ localStorage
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

    const userId = getCurrentUserId();

    // Fetch profile
    const fetchProfile = async () => {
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
                oldPassword: "",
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
                setError("Không thể tải thông tin cá nhân.");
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
            setAvatarFile(file);
            const previewUrl = URL.createObjectURL(file);
            setAvatarPreview(previewUrl);
        }
    };

    const validateUsername = (value: string) => {
        let err = "";
        if (value.trim().length < 3) {
            err = "Username phải có ít nhất 3 kí tự";
        }
        setErrors((prev) => ({ ...prev, username: err }));
        return !err;
    };

    const validateBio = (value: string) => {
        let err = "";
        if (value.length > 500) {
            err = "Bio không được vượt quá 500 kí tự";
        }
        setErrors((prev) => ({ ...prev, bio: err }));
        return !err;
    };

    const validateNewPassword = (value: string) => {
        let err = "";

        if (value) {
            if (value.length < 6) {
                err = "Mật khẩu mới phải có ít nhất 6 kí tự";
            } else if (!/[A-Z]/.test(value)) {
                err = "Mật khẩu mới phải có ít nhất 1 chữ in hoa";
            } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) {
                err = "Mật khẩu mới phải có ít nhất 1 kí tự đặc biệt";
            } else if (/\s/.test(value)) {
                err = "Mật khẩu mới không được chứa khoảng trắng";
            }
        }

        setErrors((prev) => ({ ...prev, newPassword: err }));
        return !err;
    };

    const validateConfirmPassword = (newPass: string, confirm: string) => {
        let err = "";
        if (newPass || confirm) {
            if (newPass !== confirm) {
                err = "Mật khẩu xác nhận không khớp";
            }
        }
        setErrors((prev) => ({ ...prev, confirmPassword: err }));
        return !err;
    };

    // === XỬ LÝ LƯU THAY ĐỔI ===
    const handleSave = async () => {
        if (!userId) return;

        // Validate form trước khi gửi
        const isUsernameValid = validateUsername(editForm.username);
        const isBioValid = validateBio(editForm.bio);
        const isNewPassValid = validateNewPassword(editForm.newPassword);
        const isConfirmValid = validateConfirmPassword(
            editForm.newPassword,
            editForm.confirmPassword
        );

        if (!isUsernameValid || !isBioValid || !isNewPassValid || !isConfirmValid || errors.oldPassword) {
            toast.error("Vui lòng sửa các lỗi trước khi lưu");
            return;
        }

        if (editForm.newPassword) {
            if (editForm.oldPassword) {
                if (editForm.newPassword === editForm.oldPassword) {
                    setErrors((prev) => ({
                        ...prev,
                        newPassword: "Mật khẩu mới không được trùng với mật khẩu cũ",
                    }));
                    toast.error("Mật khẩu mới không được trùng với mật khẩu cũ");
                    return;
                }
            }

            if (!editForm.oldPassword) {
                toast.error("Vui lòng nhập mật khẩu hiện tại");
                return;
            }
        }

        // === CHECK PROFILE CÓ THAY ĐỔI KHÔNG ===
        const trimmedUsername = editForm.username.trim();
        const trimmedBio = editForm.bio.trim();

        const currentUsername = (profile?.username ?? "").trim();
        const currentBio = (profile?.bio ?? "").trim();

        const isAvatarChanged = !!avatarFile;
        const isInfoChanged =
            trimmedUsername !== currentUsername ||
            trimmedBio !== currentBio;

        const shouldUpdateProfile = isAvatarChanged || isInfoChanged;

        setSaving(true);

        try {
            let didUpdateProfile = false;
            let didChangePassword = false;
            let uploadedAvatarUrl = profile?.avatarUrl || null;

            // 1. Upload avatar (nếu có)
            if (avatarFile) {
                const formData = new FormData();
                formData.append("avatar", avatarFile);

                const uploadRes = await api.post(`/api/users/${userId}/avatar`, formData);
                uploadedAvatarUrl = uploadRes.data.avatarUrl;
                didUpdateProfile = true;
                toast.success("Upload avatar thành công!");
            }

            // 2. Cập nhật username + bio NẾU CÓ THAY ĐỔI
            if (shouldUpdateProfile) {
                await api.put(`/api/users/${userId}/profile`, {
                    username: trimmedUsername,
                    bio: trimmedBio === "" ? "" : trimmedBio,
                });
                didUpdateProfile = true;
            }

            // 3. Đổi mật khẩu (nếu có)
            if (editForm.newPassword && editForm.oldPassword) {
                await api.post(`/api/users/${userId}/change-password`, {
                    oldPassword: editForm.oldPassword,
                    newPassword: editForm.newPassword,
                    confirmNewPassword: editForm.confirmPassword,
                });
                didChangePassword = true;
            }

            // Chỉ fetch lại profile khi có thay đổi gì đó
            if (didUpdateProfile || didChangePassword) {
                await fetchProfile();
            }

            // === TOAST TÙY THEO HÀNH ĐỘNG ===
            if (didUpdateProfile) {
                toast.success("Cập nhật profile thành công!");
            }
            if (didChangePassword) {
                toast.success("Đổi mật khẩu thành công!");
            }

            setIsEditModalOpen(false);
            setAvatarFile(null);
            setAvatarPreview(""); // clear preview

        } catch (err: any) {
            // toast.error(err.response?.data?.message || "Có lỗi xảy ra");
            const message = err.response?.data?.message || "Có lỗi xảy ra";
            if (
                message.toLowerCase().includes("mật khẩu hiện tại") ||
                message.toLowerCase().includes("mật khẩu cũ") ||
                message.toLowerCase().includes("old password")
            ) {
                setErrors((prev) => ({
                    ...prev,
                    oldPassword: message,
                }));
            } else {
                toast.error(message);
            }
        } finally {
            setSaving(false);
        }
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

    const displayAvatar = avatarPreview || (profile?.avatarUrl
        ? `http://localhost:8085${profile.avatarUrl}`
        : DefaultAvatar);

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

                <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden mb-4">
                    <div className="grid grid-cols-1 lg:grid-cols-3">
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

                {/* === PHẦN HIỂN THỊ OWNED NFTS === */}
                {profile?.ownedNfts && profile.ownedNfts.length > 0 && (
                    <div className="mt-16">
                        <h2 className="text-3xl font-bold text-white mb-8 text-center lg:text-left">
                            My Owned NFTs ({profile.ownedNfts.length})
                        </h2>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
                            {profile.ownedNfts.map((nft) => (
                                <div
                                    key={nft.id}
                                    onClick={() => setSelectedNft(nft)}
                                    className="mb-4 group relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl hover:shadow-purple-600/20 transition-all duration-500 hover:-translate-y-2 cursor-pointer"
                                >
                                    {/* Image */}
                                    <div className="aspect-square relative overflow-hidden">
                                        <img
                                            src={nft.imageUrl.startsWith("http") ? nft.imageUrl : `http://localhost:8085${nft.imageUrl}`}
                                            alt={nft.name}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                                        {/* Overlay "View Details" khi hover */}
                                        <div className="absolute inset-0 flex items-end justify-center pb-4 z-30 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold bg-gradient-to-r from-yellow-400 to-orange-400 text-black shadow-lg hover:scale-105 transform transition">
                                                View Details
                                            </div>
                                        </div>
                                    </div>

                                    {/* Info */}
                                    <div className="p-5 space-y-3">
                                        <h3 className="text-lg font-bold text-white truncate">{nft.name}</h3>

                                        {nft.price !== null && nft.price !== undefined ? (
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-gray-400">Price</span>
                                                <span className="text-lg font-bold text-purple-400">{nft.price} ETH</span>
                                            </div>
                                        ) : (
                                            <div className="text-sm text-gray-400">Not for sale</div>
                                        )}

                                        <div className="flex flex-wrap gap-2">
                                            {nft.category && nft.category.length > 0 ? (
                                                nft.category.map((cat, idx) => (
                                                    <span
                                                        key={idx}
                                                        className="px-3 py-1 text-xs rounded-full bg-purple-600/30 text-purple-300 border border-purple-500/50"
                                                    >
                                                        {cat}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-xs text-gray-500">No category</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Nếu không có NFT nào */}
                {profile?.ownedNfts && profile.ownedNfts.length === 0 && (
                    <div className="mt-16 text-center py-16 bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10">
                        <p className="text-xl text-white/70">Bạn chưa sở hữu NFT nào.</p>
                        <p className="text-white/50 mt-2">Hãy khám phá marketplace để sở hữu những tác phẩm tuyệt vời!</p>
                    </div>
                )}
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
                                            src={avatarPreview || (profile?.avatarUrl ? `http://localhost:8085${profile.avatarUrl}` : DefaultAvatar)}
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
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            setEditForm((prev) => ({ ...prev, username: value }));
                                            validateUsername(value);
                                        }}
                                        className={`w-full px-5 py-3 bg-white/10 border rounded-xl text-white placeholder-white/50 focus:outline-none transition text-lg ${errors.username ? "border-red-500" : "border-white/20 focus:border-purple-400"
                                            }`}
                                        placeholder="Tên người dùng"
                                    />

                                    {errors.username && (
                                        <p className="mt-[1px] text-xs" style={{ color: "#f87171" }}>{errors.username}</p>
                                    )}


                                    <textarea
                                        rows={4}
                                        value={editForm.bio}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            setEditForm((prev) => ({ ...prev, bio: value }));
                                            validateBio(value);
                                        }}
                                        className={`w-full px-5 py-3 bg-white/10 border rounded-xl text-white placeholder-white/50 focus:outline-none resize-none transition ${errors.bio ? "border-red-500" : "border-white/20 focus:border-purple-400"
                                            }`}
                                        placeholder="Tiểu sử..."
                                    />

                                    {errors.bio && (
                                        <p className="mt-1 text-xs" style={{ color: "#f87171" }}>{errors.bio}</p>
                                    )}


                                    <div className="pt-4 border-t border-white/10">
                                        <p className="text-white/70 text-sm mb-3">Đổi mật khẩu (để trống nếu không đổi)</p>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                            <input
                                                type="password"
                                                placeholder="Mật khẩu hiện tại"
                                                value={editForm.oldPassword}
                                                onChange={(e) => {
                                                    setEditForm((prev) => ({ ...prev, oldPassword: e.target.value }));
                                                    setErrors((prev) => ({ ...prev, oldPassword: "" }));
                                                }}
                                                className={`px-4 py-3 bg-white/10 border rounded-lg text-white text-sm focus:outline-none transition ${errors.oldPassword ? "border-red-500" : "border-white/20 focus:border-purple-400"
                                                    }`}
                                            />
                                            {errors.oldPassword && (
                                                <p className="mt-[1px] text-xs" style={{ color: "#f87171" }}>{errors.oldPassword}</p>
                                            )}

                                            <input
                                                type="password"
                                                value={editForm.newPassword}
                                                onChange={(e) => {
                                                    const v = e.target.value;
                                                    setEditForm((prev) => ({ ...prev, newPassword: v }));

                                                    validateNewPassword(v);
                                                    if (editForm.confirmPassword) {
                                                        validateConfirmPassword(v, editForm.confirmPassword);
                                                    }
                                                }}
                                                onBlur={(e) => validateNewPassword(e.target.value)}
                                                className={`px-4 py-3 bg-white/10 border rounded-lg text-white text-sm focus:outline-none transition ${errors.newPassword ? "border-red-500" : "border-white/20 focus:border-purple-400"
                                                    }`}
                                                placeholder="Mật khẩu mới"
                                            />

                                            {errors.newPassword && (
                                                <p className="mt-[1px] text-xs" style={{ color: "#f87171" }}>{errors.newPassword}</p>
                                            )}


                                            <input
                                                type="password"
                                                value={editForm.confirmPassword}
                                                onChange={(e) => {
                                                    const v = e.target.value;
                                                    setEditForm((prev) => ({ ...prev, confirmPassword: v }));
                                                    validateConfirmPassword(editForm.newPassword, v);
                                                }}
                                                className={`px-4 py-3 bg-white/10 border rounded-lg text-white text-sm focus:outline-none transition ${errors.confirmPassword ? "border-red-500" : "border-white/20 focus:border-purple-400"
                                                    }`}
                                                placeholder="Xác nhận mật khẩu"
                                            />

                                            {errors.confirmPassword && (
                                                <p className="mt-[1px] text-xs" style={{ color: "#f87171" }}>{errors.confirmPassword}</p>
                                            )}


                                        </div>
                                    </div>

                                    <div className="flex gap-4 pt-4">
                                        <button
                                            onClick={handleSave}
                                            disabled={saving}
                                            className="flex-1 py-3.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-70 text-white font-semibold rounded-xl transition flex items-center justify-center gap-2"
                                        >
                                            {saving ? "Đang lưu..." : <><FaSave className="text-lg" /> Lưu thay đổi</>}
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
            {/* Modal chi tiết NFT */}
            {selectedNft && (
                <NftDetailModal
                    nft={selectedNft}
                    onClose={() => setSelectedNft(null)}
                />
            )}
        </main>
    );
};

// ==== MODAL CHI TIẾT NFT ====
const NftDetailModal: React.FC<{
    nft: NftSummary;
    onClose: () => void;
}> = ({ nft, onClose }) => {
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={onClose}
        >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/80 backdrop-blur-xl" />

            <div
                className="relative bg-white/5 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden z-10"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-white/10">
                    <h2 className="text-2xl font-bold text-white">NFT Details</h2>
                    <button
                        onClick={onClose}
                        className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
                    >
                        <FaTimes className="text-xl text-white/70" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-6">
                    <div className="space-y-5">
                        <div className="flex justify-between py-3">
                            <span className="text-white/70">Nft ID</span>
                            <span className="font-mono font-bold text-purple-300">#{nft.id}</span>
                        </div>

                        <div className="flex justify-between py-3 border-b border-white/10">
                            <span className="text-white/70">Name</span>
                            <span className="font-medium text-white truncate max-w-[200px]">{nft.name}</span>
                        </div>

                        <div className="flex justify-between py-3 border-b border-white/10">
                            <span className="text-white/70">Price</span>
                            <span className="font-bold text-yellow-400">
                                {nft.price != null ? `${nft.price} ETH` : "Not listed"}
                            </span>
                        </div>

                        <div className="flex justify-between py-3 border-b border-white/10">
                            <span className="text-white/70">Category</span>
                            <span className="font-bold text-yellow-400">
                                {nft.category && nft.category.length > 0 ? nft.category.join(", ") : "N/A"}
                            </span>
                        </div>

                        {nft.ownerWallet && (
                            <div className="flex justify-between py-3 border-b border-white/10">
                                <span className="text-white/70">Owner Wallet</span>
                                <span className="font-mono text-xs text-purple-300 break-all">
                                    {nft.ownerWallet.slice(0, 6)}...{nft.ownerWallet.slice(-4)}
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="pt-6 z-10">
                        <Link
                            to={`/nft/${nft.id}`}
                            onClick={onClose}
                            className="relative block w-full overflow-hidden rounded-2xl group"
                        >
                            <span className="absolute inset-0 bg-gradient-to-r from-purple-500/30 to-pink-500/30 blur-xl scale-95 group-hover:scale-110 transition-transform duration-700" />

                            <span className="relative block w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 
                         rounded-2xl font-bold text-lg text-center
                         border border-white/10"
                            >
                                View Full Details
                            </span>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;