// src/views/product/NFTDetail.tsx
import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import type { Product } from "./index";
import "../../styles/product/style.css";

const mockProducts: Product[] = [
    { id: "1", title: "ETH #01", image: new URL('../../assets/nft1.jpg', import.meta.url).href, price: "2.5 $", category: "ETH", description: "Description for ETH #01 NFT." },
    { id: "2", title: "ETH #02", image: new URL('../../assets/nft1.jpg', import.meta.url).href, price: "4.1 $", category: "ETH", description: "Description for ETH #02 NFT." },
    { id: "3", title: "ETH #03", image: new URL('../../assets/nft1.jpg', import.meta.url).href, price: "1.2 $", category: "ETH", description: "Description for ETH #03 NFT." },
    { id: "4", title: "ETH #04", image: new URL('../../assets/nft1.jpg', import.meta.url).href, price: "3.1 $", category: "ETH", description: "Description for ETH #04 NFT." },
    { id: "5", title: "ETH #05", image: new URL('../../assets/nft1.jpg', import.meta.url).href, price: "5.3 $", category: "ETH", description: "Description for ETH #05 NFT." },
    { id: "6", title: "ETH #06", image: new URL('../../assets/nft1.jpg', import.meta.url).href, price: "2.8 $", category: "ETH", description: "Description for ETH #06 NFT." },
    { id: "7", title: "ETH #07", image: new URL('../../assets/nft1.jpg', import.meta.url).href, price: "5.3 $", category: "ETH", description: "Description for ETH #07 NFT." },
    { id: "8", title: "ETH #08", image: new URL('../../assets/nft1.jpg', import.meta.url).href, price: "2.8 $", category: "ETH", description: "Description for ETH #08 NFT." },
];

const NFTDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [product, setProduct] = useState<Product | null>(null);

    useEffect(() => {
        if (!id) return;
        const found = mockProducts.find((p) => p.id === id) ?? null;
        setProduct(found);
    }, [id]);

    if (!product) {
        return (
            <div className="container py-8">
                <p>Product not found.</p>
                <button onClick={() => navigate(-1)} className="mt-4 px-3 py-2 bg-gray-200 rounded">
                    Go Back
                </button>
            </div>
        );
    }

    return (
        <main
            className="pt-20 min-h-screen text-gray-100"
            style={{
                background:
                    "radial-gradient(1200px 600px at 10% 10%, rgba(125,61,254,0.08), transparent), linear-gradient(180deg,#0f0d10,#211b20 60%)",
            }}
        >
            <div className="container mx-auto py-8 px-6">
                <div className="flex flex-col lg:flex-row gap-6">
                    <div className="w-full lg:w-1/2 relative z-10">
                        {product.image && (
                            <img
                                src={product.image}
                                alt={product.title}
                                className="w-full h-auto rounded-lg shadow-lg"
                            />
                        )}
                    </div>

                    <div className="w-full lg:w-1/2 relative z-10">
                        <h1 className="text-3xl font-semibold text-white">{product.title}</h1>
                        {product.price && (
                            <p className="text-lg font-medium mt-4 text-yellow-300">Price: {product.price}</p>
                        )}
                        <p className="mt-4 text-lg text-white/80">{product.description}</p>

                        <div className="mt-6 flex gap-4">
                            <button className="px-6 py-3 bg-green-600 text-white text-lg rounded-md shadow-md hover:bg-green-700 relative z-20 pointer-events-auto">
                                Buy
                            </button>
                            <Link
                                to="/product"
                                className="px-6 py-3 border border-gray-300 text-lg text-white rounded-md shadow-md hover:bg-gray-100 hover:text-black relative z-20 pointer-events-auto"
                            >
                                Back to list
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
};

export default NFTDetail;