// src/pages/DetailNFT.tsx
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../../api/axiosInstance";
import DefaultNftImage from "../../assets/nft1.jpg";
import "../../styles/product/style.css";

// Dựa trên NftDTO từ backend
interface NftDetail {
    id: number;
    tokenId: string;
    name: string;
    description: string | null;
    imageUrl: string | null;
    metadataUrl: string | null;
    attributes: Array<{ trait_type: string; value: string }> | null;
    price: number | null;
    isForSale: boolean;
    mintedAt: string;
    ownerId: number | null;
    creatorId: number;
    contractAddress: string;
    categoryIds: number[];
    ownerAddress: string | null;
    creatorAddress: string | null;
}

const DetailNFT: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [nft, setNft] = useState<NftDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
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

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });

        fetchNft();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen pt-24 pb-12 px-6 flex items-center justify-center">
                <div className="w-full max-w-5xl mx-auto">
                    <div className="grid md:grid-cols-2 gap-12 animate-pulse">
                        <div className="bg-white/5 border border-white/10 rounded-3xl aspect-square" />
                        <div className="space-y-6">
                            <div className="h-12 bg-white/10 rounded-2xl w-3/4" />
                            <div className="h-6 bg-white/5 rounded-xl w-full" />
                            <div className="h-32 bg-white/5 rounded-2xl" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !nft) {
        return (
            <div className="min-h-screen pt-32 text-center">
                <h2 className="text-4xl font-bold text-red-400 mb-4">NFT Not Found</h2>
                <p className="text-white/70 mb-8">{error || "This NFT does not exist or has been removed."}</p>
                <Link
                    to="/marketplace"
                    className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold hover:scale-105 transition"
                >
                    Back to Marketplace
                </Link>
            </div>
        );
    }

    const displayImage = nft.imageUrl || DefaultNftImage;
    const displayPrice = nft.price !== null ? `${nft.price.toFixed(4)} ETH` : "Not for sale";
    const mintedDate = new Date(nft.mintedAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });

    return (
        <main
            className="pt-24 pb-20 min-h-screen text-gray-100"
            style={{
                paddingTop: '50px',
                background:
                    "radial-gradient(1400px 800px at 20% 10%, rgba(168,85,247,0.12), transparent), linear-gradient(180deg, #0a0810 0%, #1a1423 100%)",
            }}
        >
            <div className="max-w-7xl mx-auto px-6">
                {/* Breadcrumb */}
                <div className="max-w-6xl mx-auto mb-6 flex items-center gap-2 text-sm text-white/60 z-30">
                    <Link to="/home" className="hover:text-white transition">
                        Home
                    </Link>
                    <span>/</span>
                    <Link to="/all-nft" className="hover:text-white transition">
                        Marketplace
                    </Link>
                    <span>/</span>
                    <span className="text-white">{nft.name}</span>
                </div>

                <div className="grid md:grid-cols-2 gap-12 lg:gap-16">
                    {/* Image Section */}
                    <div className="relative group">
                        <div className="relative rounded-3xl overflow-hidden border border-white/10 backdrop-blur-md bg-white/5 shadow-2xl">
                            <img
                                src={displayImage}
                                alt={nft.name}
                                className="w-full h-full object-cover max-h-[600px] mx-auto"
                                onError={(e) => {
                                    e.currentTarget.src = DefaultNftImage;
                                    e.currentTarget.className = "p-16 bg-gray-800/50 object-contain";
                                }}
                            />

                            {/* Overlay hover effect */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        </div>

                        {/* Sale badge */}
                        {nft.isForSale && (
                            <div className="absolute top-6 right-6 z-10">
                                <span className="px-5 py-2.5 rounded-full text-sm font-bold bg-gradient-to-r from-green-400 to-emerald-500 text-black shadow-lg">
                                    FOR SALE
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Info Section */}
                    <div className="flex flex-col justify-center space-y-8">
                        {/* Top meta */}
                        <div className="flex flex-wrap items-center gap-3 text-sm mb-2">
                            {/* {nft.categoryIds && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-purple-400/40 bg-purple-500/10 px-3 py-1 text-purple-200">
                                    <span className="w-1.5 h-1.5 rounded-full bg-purple-300" />
                                    {nft.categoryIds} Collection
                                </span>
                            )} */}
                            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-white/80">
                                ID: #{nft.id}
                            </span>

                        </div>
                        <div>
                            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
                                {nft.name || `NFT #${nft.tokenId}`}
                            </h1>

                            {/* {nft.description && (
                                <p className="text-lg text-white/80 leading-relaxed max-w-2xl">
                                    {nft.description}
                                </p>
                            )} */}
                        </div>

                        {/* Price Box */}
                        <div className="p-6 rounded-2xl bg-gradient-to-br from-purple-900/30 to-pink-900/20 border border-white/10 backdrop-blur-sm mb-3">
                            <p className="text-sm uppercase text-white/60 font-semibold mb-2">Current Price</p>
                            <p className={`text-4xl font-bold ${nft.isForSale ? "text-green-400" : "text-white/50"}`}>
                                {displayPrice}
                            </p>
                            {!nft.isForSale && <p className="text-sm text-white/60 mt-2">This NFT is not listed for sale</p>}
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-2 gap-6 mt-4">
                            <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
                                <p className="text-white/60 text-sm">Token ID</p>
                                <p className="font-mono text-white font-semibold truncate">{nft.tokenId}</p>
                            </div>
                            <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
                                <p className="text-white/60 text-sm">Minted On</p>
                                <p className="text-white font-medium">{mintedDate}</p>
                            </div>
                            <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
                                <p className="text-white/60 text-sm">Contract</p>
                                <p className="font-mono text-xs text-white/80 truncate">
                                    {nft.contractAddress}
                                </p>
                            </div>
                            <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
                                <p className="text-white/60 text-sm">Owner</p>
                                <p className="font-mono text-xs text-white/80 truncate">
                                    {nft.ownerAddress || "Unknown"}
                                </p>
                            </div>
                        </div>

                        <div className="lg:col-span-2 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 sm:p-7 space-y-4 mt-4">
                            <h2 className="text-lg font-semibold text-white">Description</h2>
                            {nft.description && (
                                <p className="text-lg text-white/80 leading-relaxed max-w-2xl">
                                    {nft.description}
                                </p>
                            )}
                        </div>

                        {/* Attributes */}
                        {nft.attributes && nft.attributes.length > 0 && (
                            <div>
                                <h3 className="text-xl font-bold mb-4 text-white">Attributes</h3>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                    {nft.attributes.map((attr, idx) => (
                                        <div
                                            key={idx}
                                            className="p-4 rounded-xl bg-gradient-to-br from-white/5 to-white/10 border border-white/10 text-center"
                                        >
                                            <p className="text-xs uppercase text-white/60 font-semibold">{attr.trait_type}</p>
                                            <p className="mt-2 text-white font-bold">{attr.value}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex gap-4 mt-8">
                            {nft.isForSale ? (
                                <button className="flex-1 py-4 px-8 rounded-full font-bold text-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transform hover:scale-105 transition text-white shadow-xl z-10">
                                    Buy Now
                                </button>
                            ) : (
                                <button disabled className="flex-1 py-4 px-8 rounded-full font-bold text-lg bg-white/10 text-white/40 cursor-not-allowed border border-white/10 z-10">
                                    Not For Sale
                                </button>
                            )}

                            <Link
                                to="/all-nft"
                                className="flex px-8 py-4 items-center justify-center rounded-full border border-white/20 hover:bg-white/10 transition font-semibold z-10"
                            >
                                ← Back to list

                            </Link>
                        </div>
                    </div>
                </div>
                {/* Contract Info */}
                <section className="max-w-6xl mx-auto mt-16 grid grid-cols-1 lg:grid-cols-3 gap-8 mt-4">
                    <div className="lg:col-span-2 rounded-3xl border border-white/10 bg-white/5 backdrop-blur p-8">
                        <h2 className="text-xl font-bold mb-4">About this NFT</h2>
                        <p className="text-white/70">
                            {nft.description || "This NFT was minted on Solana blockchain and is part of a unique digital collection."}
                        </p>
                    </div>

                    <div className="space-y-6">
                        <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur p-6">
                            <h3 className="font-semibold mb-4">Details</h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-white/50">Token ID</span>
                                    <span>{nft.tokenId}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-white/50">Name</span>
                                    <span>{nft.name}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-white/50">Price</span>
                                    <span>{nft.price || "Unknown"}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-white/50">Contract Address</span>
                                    <span className="font-mono text-xs">{nft.contractAddress.slice(0, 8)}...{nft.contractAddress.slice(-6)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-white/50">Minted On</span>
                                    <span>{mintedDate}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
};

export default DetailNFT;