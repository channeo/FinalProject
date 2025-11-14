// src/views/product/NFTDetail.tsx
import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import type { Product } from "./index";

const mockProducts: Product[] = [
    { id: "1", title: "Cool NFT #1", image: new URL('../../assets/nft1.jpg', import.meta.url).href, price: "2.5 $", description: "First NFT" },
    { id: "2", title: "Cool NFT #2", image: new URL('../../assets/nft1.jpg', import.meta.url).href, price: "4.1 $", description: "Second NFT" },
    { id: "3", title: "Cool NFT #3", image: new URL('../../assets/nft1.jpg', import.meta.url).href, price: "1.2 $", description: "Third NFT" },
    { id: "4", title: "Cool NFT #4", image: new URL('../../assets/nft1.jpg', import.meta.url).href, price: "3.1 $", description: "First NFT" },
    { id: "5", title: "Cool NFT #5", image: new URL('../../assets/nft1.jpg', import.meta.url).href, price: "5.3 $", description: "Second NFT" },
    { id: "6", title: "Cool NFT #6", image: new URL('../../assets/nft1.jpg', import.meta.url).href, price: "2.8 $", description: "Third NFT" },
    { id: "7", title: "Cool NFT #7", image: new URL('../../assets/nft1.jpg', import.meta.url).href, price: "5.3 $", description: "First NFT" },
    { id: "8", title: "Cool NFT #8", image: new URL('../../assets/nft1.jpg', import.meta.url).href, price: "2.8 $", description: "Second NFT" },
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
        <main className="pt-20 bg-[#7d3fde] min-h-screen text-gray-100">
            <div className="container mx-auto py-8">
                <div className="flex flex-col lg:flex-row gap-6">
                    <div className="w-full lg:w-1/2">
                        {product.image && (
                            <img src={product.image} alt={product.title} className="w-full h-auto rounded-md" />
                        )}
                    </div>

                    <div className="w-full lg:w-1/2">
                        <h1 className="text-2xl font-semibold">{product.title}</h1>
                        {product.price && <p className="text-lg font-medium mt-2">Price: {product.price}</p>}
                        <p className="mt-4 text-gray-700">{product.description}</p>

                        <div className="mt-6">
                            <button className="px-4 py-2 bg-green-600 text-white rounded mr-3">Buy</button>
                            <Link to="/product" className="px-4 py-2 border rounded">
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
