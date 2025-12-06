//page/product
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "../../styles/product/style.css";
import { fetchActiveListings } from "../../services/listingServices";
import { fetchCategories } from "../../services/categoriesServices";

export interface Product {
    id: string;
    title: string;
    image?: string;
    price?: number | string;
    category?: string;
    [k: string]: any;
}

export interface CategoryDTO {
    id: number;
    name: string;
}

const ProductPage: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [query, setQuery] = useState<string>("");
    const [categories, setCategories] = useState<CategoryDTO[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string>("all");

    useEffect(() => {
        const loadData = async () => {
            try {
                // Chạy song song 2 API → nhanh gấp đôi
                const [listingsData, categoriesData] = await Promise.all([
                    fetchActiveListings(),
                    fetchCategories(), // ← Dùng hàm mới tạo
                ]);

                // Map NFT listings
                const mapped: Product[] = listingsData.map((l: any) => ({
                    id: l.id.toString(),
                    title: l.nftName,
                    image: l.imageUrl,
                    price: `${l.price} ${l.currency}`,
                    category: l.category || "Uncategorized",
                }));

                setProducts(mapped);
                setCategories(categoriesData);

            } catch (err) {
                console.error("Lỗi tải dữ liệu:", err);
                setProducts([]);
                setCategories([]);
            }

            window.scrollTo(0, 0);
        };

        loadData();
    }, []);

    const duplicatedProducts = useMemo(() => [...products, ...products, ...products], [products]);

    const filtered = useMemo(() => {
        let result = products;

        // Lọc theo category đã chọn
        if (selectedCategory !== "all") {
            result = result.filter((p) => p.category === selectedCategory);
        }

        // Lọc theo từ khóa tìm kiếm
        if (query.trim()) {
            const q = query.trim().toLowerCase();
            result = result.filter((p) => {
                const title = (p.title || "").toLowerCase();
                const cat = (p.category || "").toLowerCase();
                return title.includes(q) || cat.includes(q);
            });
        }

        return result;
    }, [products, selectedCategory, query]);

    const categoryCounts = useMemo(() => {
        const counts: Record<string, number> = { all: products.length };

        categories.forEach((cat) => {
            counts[cat.name] = products.filter((p) => p.category === cat.name).length;
        });

        return counts;
    }, [products, categories]);

    return (
        <main
            className="pt-20 min-h-screen text-gray-100"
            style={{
                background:
                    "radial-gradient(1200px 600px at 10% 10%, rgba(125,61,254,0.08), transparent), linear-gradient(180deg,#0f0d10,#211b20 60%)",
            }}
        >

            <div className="mx-auto max-w-screen-xl px-6 py-12">
                {/* top row: title + centered search */}
                <div className="w-full mb-8">
                    <div className="flex flex-col md:flex-row md:items-center gap-6">
                        {/* Title */}
                        <div className="md:flex-0">
                            <h1 className="text-4xl sm:text-5xl font-extrabold text-white drop-shadow-md">Explore NFTs</h1>
                        </div>

                        {/* Center search - search input centered; Browse removed as requested */}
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
                                            zIndex: 10,
                                            outline: "none",                    // Bỏ hoàn toàn outline
                                            boxShadow: "none",                  // Đề phòng một số theme thêm shadow focus
                                            WebkitAppearance: "none",           // Đặc biệt quan trọng trên macOS/Safari
                                            borderRadius: "9999px",
                                        }}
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

                        {/* right spacer (keeps centered alignment with title) */}
                        <div className="hidden md:block md:flex-0 md:w-40" />
                    </div>
                </div>

                {/* CATEGORY TABS */}
                <div className="flex flex-wrap gap-3 justify-center" style={{ marginBottom: '32px' }}>
                    <button
                        onClick={() => setSelectedCategory("all")}
                        className={`
                                z-10 px-6 py-3 rounded-full font-semibold text-sm transition-all duration-300
                                ${selectedCategory === "all"
                                ? "bg-gradient-to-r from-yellow-400 to-orange-400 text-black shadow-lg ring-2 ring-yellow-400/60"
                                : "bg-white/5 border border-white/6 text-white/80 hover:ring-2 hover:ring-yellow-400/40"
                            }
                        `}
                    >
                        All NFTs ({categoryCounts.all || 0})
                    </button>

                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.name)}
                            className={`
                                    z-10 relative px-6 py-3 rounded-full font-semibold text-sm transition-all
                                    ${selectedCategory === cat.name
                                    ? "bg-gradient-to-r from-yellow-400 to-orange-400 text-black shadow-lg ring-2 ring-yellow-400/50 ring-offset-4"
                                    : "bg-white/5 border border-white/6 text-white/80 hover:ring-2 hover:ring-yellow-400/30 hover:ring-offset-4"
                                }
                            `}
                        >
                            {cat.name} ({categoryCounts[cat.name] || 0})
                        </button>
                    ))}
                </div>

                {/* Horizontal Scrolling Product List */}
                <div className="marquee-container mb-8 overflow-hidden whitespace-nowrap">
                    <div className="marquee-items inline-flex animate-marquee">
                        {duplicatedProducts.map((p, index) => (
                            <div key={`${p.id}-${index}`} className="marquee-item flex-shrink-0">
                                <Link to={`/product/${p.id}`} className="block">
                                    <div className="relative bg-transparent rounded-2xl border border-white/6 backdrop-blur-sm p-3">
                                        <img src={p.image} alt={p.title} className="w-32 h-32 object-cover rounded-xl" />
                                        <p className="text-white text-sm mt-2 text-center">{p.title}</p>
                                    </div>
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>

                {/* grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                    {filtered.length === 0 ? (
                        <div className="col-span-full text-center py-20 text-white/70">
                            No results for "{query || selectedCategory === "all" ? "your search" : selectedCategory}"
                        </div>
                    ) : (
                        filtered.map((p) => (
                            <div
                                key={p.id}
                                className="group relative rounded-2xl overflow-hidden transform transition-all duration-400 hover:-translate-y-3"
                            >
                                <div
                                    className="absolute inset-0 pointer-events-none"
                                    aria-hidden="true"
                                    style={{
                                        background:
                                            "linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))",
                                        boxShadow: "0 10px 30px rgba(8,6,10,0.6), inset 0 1px 0 rgba(255,255,255,0.02)",
                                    }}
                                />

                                <div className="relative bg-transparent rounded-2xl border border-white/6 backdrop-blur-sm overflow-hidden">
                                    <div className="relative h-64 w-full rounded-t-2xl">
                                        <img
                                            src={p.image ?? "/assets/default.jpg"}
                                            alt={p.title}
                                            className="h-full w-full object-cover transform transition-transform duration-500 group-hover:scale-105"
                                            loading="lazy"
                                        />

                                        <div
                                            className="absolute inset-0 pointer-events-none"
                                            style={{
                                                background:
                                                    'radial-gradient(50% 50% at 50% 30%, rgba(255,200,80,0.05), rgba(0,0,0,0.45))',
                                            }}
                                        />

                                        {p.category && (
                                            <div className="absolute top-4 left-4 z-20">
                                                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-black/50 text-white/90 border border-white/6">
                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="opacity-90">
                                                        <path d="M12 2l3 7h7l-5.6 4.2L19 22l-7-4-7 4 1.6-8.8L2 9h7l3-7z" fill="currentColor" />
                                                    </svg>
                                                    <span>{p.category}</span>
                                                </span>
                                            </div>
                                        )}

                                        <div className="absolute inset-0 flex items-end justify-center pb-4 z-30 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                            <Link
                                                to={`/product/${p.id}`}
                                                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold bg-gradient-to-r from-yellow-400 to-orange-400 text-black shadow-lg hover:scale-105 transform transition"
                                            >
                                                View NFT
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                                    <path d="M5 12h14M13 5l6 7-6 7" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                            </Link>
                                        </div>
                                    </div>

                                    <div className="p-5">
                                        <h2 className="text-lg font-bold text-white tracking-tight mb-1">{p.title}</h2>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-xs uppercase text-white/70 font-semibold">{p.category}</p>
                                                <p className="mt-2 text-sm font-medium text-yellow-300">{p.price}</p>
                                            </div>

                                            <div className="flex flex-col items-end">
                                                <span className="inline-block text-xs px-2 py-1 rounded-md bg-white/5 border border-white/6 text-white/80">Verified</span>
                                                <span className="mt-2 inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full bg-white/6 border border-white/6 text-white">
                                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="opacity-90">
                                                        <path d="M12 17l-5-5 1.4-1.4L12 14.2l5.6-5.6L19 9l-7 8z" fill="currentColor" />
                                                    </svg>
                                                    Premium
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <Link to={`/product/${p.id}`} className="absolute inset-0 z-0" aria-hidden="true" />
                            </div>
                        ))
                    )}
                </div>
            </div>
        </main>
    );
};

export default ProductPage;