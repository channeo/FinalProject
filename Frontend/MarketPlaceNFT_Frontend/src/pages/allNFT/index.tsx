// src/pages/nftMarketplace.tsx
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axiosInstance";
import "../../styles/product/style.css";
import DefaultNftImage from "../../assets/nft1.jpg";

// DTO từ backend (dựa trên NftSummaryDTO)
interface NftSummary {
    id: number;
    name: string;
    imageUrl: string;
    price: number | null;
    tokenId: string;
    contractAddress: string;
    categoryNames?: string[]; // nếu bạn trả về tên category
    isForSale?: boolean;
}

const NFT_MARKETPLACE_API = "/api/filter"; // proxy trong vite/react sẽ tự forward về backend

const NftMarketplace: React.FC = () => {
    const [nfts, setNfts] = useState<NftSummary[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [query, setQuery] = useState<string>("");

    // Pagination & filter state
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const pageSize = 24;

    // Hàm gọi API filter (có thể mở rộng thêm param sau)
    const fetchNfts = useCallback(async (reset: boolean = false) => {
        if (!hasMore && !reset) return;

        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: reset ? "0" : page.toString(),
                size: pageSize.toString(),
                sort: "mintedAt,desc", // mới nhất trước
                ...(query.trim() && { name: query.trim() }),
            });

            const res = await api.get<NftSummary[]>(NFT_MARKETPLACE_API, { params });

            setNfts(prev => reset ? res.data : [...prev, ...res.data]);
            setHasMore(res.data.length === pageSize);
            if (reset) setPage(0);
            else setPage(prev => prev + 1);
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to load NFTs");
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [page, query, hasMore]);

    // Load lần đầu
    useEffect(() => {
        fetchNfts(true);
        window.scrollTo(0, 0);
    }, []);

    // Khi search thay đổi → reset lại danh sách
    useEffect(() => {
        const timeout = setTimeout(() => {
            fetchNfts(true);
        }, 400); // debounce nhẹ

        return () => clearTimeout(timeout);
    }, [query]);

    // Infinite scroll
    useEffect(() => {
        const handleScroll = () => {
            if (window.innerHeight + document.documentElement.scrollTop
                > document.documentElement.offsetHeight - 1000) {
                if (!loading && hasMore) {
                    fetchNfts();
                }
            }
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [loading, hasMore, fetchNfts]);

    // Search handler
    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        setQuery(e.target.value);
    };

    const clearSearch = () => {
        setQuery("");
    };

    // Render NFT card
    const renderNftCard = (nft: NftSummary) => {
        const displayPrice = nft.price ? `${nft.price.toFixed(4)} ETH` : "Not for sale";
        // const displayImage = nft.imageUrl || "/assets/nft.jpg";
        const displayImage = DefaultNftImage; // tạm thời dùng ảnh placeholder
        const displayTitle = nft.name || `NFT #${nft.tokenId}`;
        const category = nft.categoryNames?.[0] || "Uncategorized";

        return (
            <div
                key={nft.id}
                className="group relative rounded-2xl overflow-hidden transform transition-all duration-400 hover:-translate-y-3"
            >
                <div className="relative bg-transparent rounded-2xl border border-white/6 backdrop-blur-sm overflow-hidden">
                    <div className="relative bg-gray-900 w-full pb-[100%] rounded-t-2xl overflow-hidden">
                        <img
                            src={displayImage}
                            alt={displayTitle}
                            className="h-full w-full object-cover transform transition-transform duration-500 group-hover:scale-105"
                            loading="lazy"
                            onError={(e) => {
                                e.currentTarget.src = "/assets/nft.jpg";
                                e.currentTarget.className = e.currentTarget.className.replace("object-cover", "object-contain");
                                e.currentTarget.className += " p-12 bg-gray-800/50";
                            }}
                        />

                        {category && (
                            <div className="absolute top-4 left-4 z-20">
                                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-black/50 text-white/90 border border-white/6">
                                    {category}
                                </span>
                            </div>
                        )}

                        <div className="absolute inset-0 flex items-end justify-center pb-4 z-30 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <Link
                                to={`/nft/${nft.id}`}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold bg-gradient-to-r from-yellow-400 to-orange-400 text-black shadow-lg hover:scale-105 transform transition"
                            >
                                View NFT
                            </Link>
                        </div>
                    </div>

                    <div className="p-5">
                        <h2 className="text-lg font-bold text-white tracking-tight mb-1">{displayTitle}</h2>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs uppercase text-white/70 font-semibold">{category}</p>
                                <p className="mt-2 text-sm font-medium text-yellow-300">{displayPrice}</p>
                            </div>
                            <div className="flex flex-col items-end">
                                <span className="inline-block text-xs px-2 py-1 rounded-md bg-white/5 border border-white/6 text-white/80">
                                    Verified
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <Link to={`/nft/${nft.id}`} className="absolute inset-0 z-0" aria-hidden="true" />
            </div>
        );
    };

    return (
        <main
            className="pt-20 min-h-screen text-gray-100"
            style={{
                background:
                    "radial-gradient(1200px 600px at 10% 10%, rgba(125,61,254,0.08), transparent), linear-gradient(180deg,#0f0d10,#211b20 60%)",
            }}
        >
            <div className="mx-auto max-w-screen-xl px-6 py-12">
                {/* Header + Search */}
                <div className="w-full mb-8">
                    <div className="flex flex-col md:flex-row md:items-center gap-6">
                        <div className="md:flex-0">
                            <h1 className="text-4xl sm:text-5xl font-extrabold text-white drop-shadow-md">
                                Explore NFTs
                            </h1>
                        </div>

                        <div className="w-full md:flex-1 flex justify-center">
                            <div className="w-full max-w-2xl flex items-center gap-3">
                                <div className="relative flex-1">

                                    <input
                                        id="product-search"
                                        className="premium w-full pl-14 pr-6 py-3 md:py-3.5 rounded-full text-white placeholder-white/60 focus:outline-none"
                                        type="search"
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        placeholder="Search by name or category ..."
                                        aria-label="Search NFTs"
                                        onKeyDown={(e) => { if (e.key === "Enter") (e.currentTarget as HTMLInputElement).blur(); }}
                                        style={{
                                            borderRadius: '9999px',
                                            position: 'relative',
                                            zIndex: 1,
                                            background: 'rgba(30, 25, 40, 0.9)',
                                            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255,255,255,0.05)',
                                        }}
                                        onFocus={(e) => e.target.style.borderRadius = '9999px'}
                                        onBlur={(e) => e.target.style.borderRadius = '9999px'}
                                    />

                                    {/* CLEAR BUTTON */}
                                    {query.length > 0 && (
                                        <button
                                            onClick={() => setQuery("")}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/40 border border-white/8 text-white text-sm hover:bg-black/30 transition"
                                            aria-label="Clear search"
                                            style={{ backdropFilter: "blur(4px)", zIndex: 20 }}
                                        >
                                            Clear
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                                                <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="hidden md:block md:flex-0 md:w-40" />
                    </div>
                </div>

                {/* Loading & Error */}
                {loading && nfts.length === 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                        {[...Array(12)].map((_, i) => (
                            <div key={i} className="bg-white/5 border border-white/10 rounded-2xl h-96 animate-pulse" />
                        ))}
                    </div>
                )}

                {error && (
                    <div className="text-center py-20 text-red-400 text-xl">
                        {error}
                    </div>
                )}

                {/* NFT Grid */}
                {!loading && nfts.length === 0 && !error && (
                    <div className="col-span-full text-center py-20 text-white/70">
                        No NFTs found for "<span className="font-semibold text-white">{query}</span>"
                    </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                    {nfts.map(renderNftCard)}
                </div>

                {/* Load more indicator */}
                {loading && nfts.length > 0 && (
                    <div className="text-center py-12">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-yellow-400"></div>
                    </div>
                )}

                {!hasMore && nfts.length > 0 && (
                    <div className="text-center py-12 text-white/60">
                        You've reached the end
                    </div>
                )}
            </div>
        </main>
    );
};

export default NftMarketplace;