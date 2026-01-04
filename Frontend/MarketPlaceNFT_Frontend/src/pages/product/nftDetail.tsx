import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import type { Product } from "./index";
import "../../styles/product/style.css";
import { fetchActiveListings, fetchListingById } from "../../services/listingServices"; // THÊM IMPORT NÀY
import { buyNftFromListing } from "../../services/nftListingServices"; // THÊM IMPORT NÀY ĐỂ BUY
import { useWallet } from "../../contexts/AutoConnectProvider"; // Giả sử bạn có hook này để lấy account
import api from "../../api/axiosInstance";


interface NftDetail {
    id: number;
    tokenId: string;
    name: string;
    description: string | null;
    mintedAt: string;
    contractAddress: string;
    ownerAddress: string | null;
}

const NFTDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [product, setProduct] = useState<Product | null>(null);
    const [allProducts, setAllProducts] = useState<Product[]>([]); // để lấy related
    const { account } = useWallet(); // Lấy wallet address hiện tại

    const [nft, setNft] = useState<NftDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [loadingBuy, setLoadingBuy] = useState(false);

    useEffect(() => {
        const fetchDetail = async () => {
            if (!id) return;
            try {
                const listing = await fetchListingById(Number(id));
                const nftResponse = await api.get<NftDetail>(`/api/${listing.nftId}`);
                setNft(nftResponse.data);
                const mapped: Product = {
                    id: listing.id.toString(),
                    title: listing.nftName || `NFT #${listing.tokenId}`,
                    image: listing.imageUrl,
                    price: `${listing.price} ${listing.currency}`,
                    category: listing.category,
                    description: "Mô tả từ NFT", // nếu backend có description thì set listing.description
                    tokenId: listing.tokenId, // THÊM tokenId để buy
                    listingPrice: listing.price // THÊM giá để gửi value khi buy
                };
                setProduct(mapped);
            } catch (err) {
                console.error("Lỗi lấy listing:", err);
                setProduct(null);
            }

            window.scrollTo({ top: 0, behavior: "smooth" });
        };

        const fetchAll = async () => {
            try {
                const data = await fetchActiveListings();
                const mapped: Product[] = data.map((l) => ({
                    id: l.id.toString(),
                    title: l.nftName,
                    image: l.imageUrl,
                    price: `${l.price} ${l.currency}`,
                    category: l.category,
                }));
                setAllProducts(mapped);
            } catch (err) {
                console.error("Lỗi lấy all listings:", err);
            }
        };

        const fetchNft = async () => {
            if (!id) return;
            setLoading(true);
            try {
                const res = await api.get<NftDetail>(`/api/${id}`);
                setNft(res.data);
            } catch (err: any) {
                setError(err.response?.data?.message || "NFT not found or failed to load");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchNft();
        fetchDetail();
        fetchAll();
    }, [id]);

    // HÀM MỚI: Xử lý buy NFT
    const handleBuy = async () => {
        if (!account) {
            alert("Vui lòng kết nối ví trước khi mua!");
            return;
        }
        if (!product || !product.tokenId || !product.listingPrice) {
            alert("Lỗi dữ liệu NFT!");
            return;
        }

        setLoadingBuy(true);
        try {
            const result = await buyNftFromListing(
                product.tokenId,
                Number(id), // listingId = id từ params
                product.listingPrice
            );

            alert(`Mua thành công! Xem tx: ${result.explorer}`);
            // Optional: Reload trang hoặc navigate về list
            navigate("/product");
        } catch (err) {
            alert("Mua thất bại! Vui lòng kiểm tra giá tiền hoặc tài khoản ví đang sử dụng");
        } finally {
            setLoadingBuy(false);
        }
    };

    if (!product) {
        return (
            <main className="pt-24 min-h-screen bg-gradient-to-b from-[#050308] via-[#120c18] to-[#1d1524] text-gray-100">
                <div className="container mx-auto px-6">
                    <div className="max-w-xl mx-auto mt-12 bg-white/5 border border-white/10 rounded-2xl p-8 text-center backdrop-blur-xl shadow-2xl">
                        <h1 className="text-2xl font-semibold mb-2">Product not found</h1>
                        <p className="text-white/70">
                            The NFT you are looking for does not exist or has been removed.
                        </p>
                        <button
                            onClick={() => navigate(-1)}
                            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition"
                        >
                            ← Go Back
                        </button>
                    </div>
                </div>
            </main>
        );
    }

    const related = allProducts
        .filter((p) => p.category === product.category && p.id !== product.id)
        .slice(0, 4);

    const mintedDate = nft ? new Date(nft.mintedAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }) : "";
    return (
        <main
            className="pt-24 min-h-screen text-gray-100"
            style={{
                paddingTop: '50px',
                background:
                    "radial-gradient(1000px 600px at 10% 0%, rgba(125,61,254,0.25), transparent), radial-gradient(900px 500px at 90% 100%, rgba(0,212,255,0.18), transparent), linear-gradient(180deg,#050308,#1a121f 60%, #050308)",
            }}
        >
            <div className="container mx-auto px-4 sm:px-6 pb-16">
                {/* Breadcrumb */}
                <div className="max-w-6xl mx-auto mb-6 flex items-center gap-2 text-sm text-white/60">
                    <Link to="/" className="hover:text-white transition">
                        Home
                    </Link>
                    <span>/</span>
                    <Link to="/product" className="hover:text-white transition">
                        Marketplace
                    </Link>
                    <span>/</span>
                    <span className="text-white">{product.title}</span>
                </div>

                {/* Main card */}
                <section className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
                    {/* Left: Image */}
                    <div className="relative">
                        <div className="absolute -inset-4 bg-gradient-to-tr from-purple-600/40 via-fuchsia-500/20 to-cyan-400/30 blur-3xl opacity-80 pointer-events-none" />
                        <div className="relative bg-white/5 border border-white/10 rounded-3xl overflow-hidden backdrop-blur-xl shadow-[0_18px_60px_rgba(0,0,0,0.7)]">
                            {product.image && (
                                <img
                                    src={product.image}
                                    alt={product.title}
                                    className="w-full h-full object-cover"
                                />
                            )}
                        </div>
                    </div>

                    {/* Right: Info */}
                    <div className="relative z-10 space-y-6">
                        {/* Top meta */}
                        <div className="flex flex-wrap items-center gap-3 text-sm">
                            {product.category && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-purple-400/40 bg-purple-500/10 px-3 py-1 text-purple-200">
                                    <span className="w-1.5 h-1.5 rounded-full bg-purple-300" />
                                    {product.category} Collection
                                </span>
                            )}
                            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-white/80">
                                ID: #{product.id}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3 py-1 text-emerald-200">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                                On sale
                            </span>
                        </div>

                        {/* Title + price */}
                        <div>
                            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
                                {product.title}
                            </h1>
                            {product.price && (
                                <div className="mt-4 flex items-baseline gap-3">
                                    <span className="text-2xl font-bold text-yellow-300">{product.price}</span>
                                    <span className="text-sm text-white/60">≈ ${(parseFloat(product.price.toString()) * 3000).toFixed(2)} USD</span>
                                </div>
                            )}
                        </div>


                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs text-white/50">Token Id</p>
                                <p className="mt-1 font-medium">{nft?.tokenId}</p>
                            </div>
                            <div>
                                <p className="text-xs text-white/50">Minted On</p>
                                <p className="mt-1 font-medium">{mintedDate}</p>
                            </div>
                        </div>


                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs text-white/50">Contract</p>
                                <p className="mt-1 font-medium">{nft?.contractAddress.slice(0, 8)}...{nft?.contractAddress.slice(-6)}</p>
                            </div>
                            <div>
                                <p className="text-xs text-white/50">Owner</p>
                                <p className="mt-1 font-medium">{nft?.ownerAddress || "Unknown"}</p>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-wrap gap-4">
                            <button
                                onClick={handleBuy}
                                disabled={loadingBuy || !account}
                                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl border border-white/20 bg-white/5 text-sm font-medium text-white/90 hover:bg-white/10 hover:border-white/40 transition disabled:opacity-50"
                            >
                                {loadingBuy ? "Buying..." : "Buy now"}
                            </button>
                            {/* <button className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl border border-white/20 bg-white/5 text-sm font-medium text-white/90 hover:bg-white/10 hover:border-white/40 transition">
                                Add to wishlist
                            </button> */}
                            <Link
                                to="/product"
                                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl border border-white/20 bg-white/5 text-sm font-medium text-white/90 hover:bg-white/10 hover:border-white/40 transition"
                            // className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl border border-transparent text-sm font-medium text-white/70 hover:text-white hover:bg-white/5 transition"
                            >
                                ← Back to list

                            </Link>
                        </div>
                    </div>
                </section>

                {/* Detail + extra info */}
                <section className="max-w-6xl mx-auto mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6">
                        <h2 className="text-lg font-semibold text-white">Description</h2>
                        <p className="text-sm sm:text-base leading-relaxed text-white/75">
                            {nft?.description}
                        </p>
                    </div>

                    <div className="space-y-4">
                        <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6">
                            <h3 className="text-sm font-semibold text-white mb-3">Details</h3>
                            <ul className="space-y-2 text-sm text-white/75">
                                <li className="flex justify-between gap-4">
                                    <span className="text-white/50">Name</span>
                                    <span>{nft?.name}</span>
                                </li>
                                <li className="flex justify-between gap-4">
                                    <span className="text-white/50">Price</span>
                                    <span>{product.price}</span>
                                </li>
                                <li className="flex justify-between gap-4">
                                    <span className="text-white/50">Category</span>
                                    <span>{product.category}</span>
                                </li>
                                <li className="flex justify-between gap-4">
                                    <span className="text-white/50">Contract</span>
                                    <span className="font-mono truncate">{nft?.contractAddress.slice(0, 8)}...{nft?.contractAddress.slice(-6)}</span>
                                </li>
                                <li className="flex justify-between gap-4">
                                    <span className="text-white/50">Minted On</span>
                                    <span>{mintedDate}</span>
                                </li>
                            </ul>
                        </div>

                        <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6">
                            <h3 className="text-sm font-semibold text-white mb-3">Chain activity</h3>
                            <p className="text-xs text-white/60">
                                Activity history, offers and transfers will appear here.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Related NFTs */}
                {related.length > 0 && (
                    <section className="max-w-6xl mx-auto mt-12">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-semibold text-white">
                                More from this collection
                            </h2>
                            <Link
                                to="/product"
                                className="text-sm text-white/60 hover:text-white transition z-10"
                            >
                                View all →
                            </Link>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                            {related.map((item) => (
                                <Link
                                    key={item.id}
                                    to={`/product/${item.id}`}
                                    className="group relative rounded-2xl border border-white/20 bg-white/10 hover:bg-white/20 overflow-hidden backdrop-blur-x1 hover:border-purple-500 transition-all duration-300"
                                >
                                    {/* Ảnh với hiệu ứng zoom */}
                                    {item.image && (
                                        <img
                                            src={item.image}
                                            alt={item.title}
                                            className="w-full h-32 sm:h-40 object-cover group-hover:scale-105 transition-transform duration-300 border-none"
                                        />
                                    )}

                                    {/* Lớp phủ chứa chữ "View All" */}
                                    <div className="absolute inset-0 flex justify-center items-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <span className="text-white text-lg font-semibold">View All</span>
                                    </div>

                                    <div className="p-3 sm:p-4 space-y-1">
                                        <p className="text-xs text-white/50">{item.category}</p>
                                        <p className="text-sm font-medium text-white truncate">{item.title}</p>
                                        {item.price && (
                                            <p className="text-xs text-amber-300 font-semibold">{item.price}</p>
                                        )}
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </main>
    );
};

export default NFTDetail;