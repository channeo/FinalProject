import React, { useState, type ChangeEvent, type FormEvent } from "react";
import WalletConnectedBar from "../../components/wallet/WalletConnectedBar";
import '../../styles/mint/style.css'

interface NFTAttribute {
    trait_type: string;
    value: string;
}

const CreateNFTPage: React.FC = () => {
    const [file, setFile] = useState<File | null>(null);
    const [filePreview, setFilePreview] = useState<string | null>(null);
    const [name, setName] = useState<string>("");
    const [description, setDescription] = useState<string>("");
    const [putOnMarketplace, setPutOnMarketplace] = useState<boolean>(true);
    const [price, setPrice] = useState<string>("");
    const [royalties, setRoyalties] = useState<string>("10");
    const [unlockOncePurchased, setUnlockOncePurchased] = useState<boolean>(false);
    const [unlockableContent, setUnlockableContent] = useState<string>("");
    const [freeMinting, setFreeMinting] = useState<boolean>(false);
    const [selectedCollection, setSelectedCollection] = useState<string | null>(null);
    const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
    const [attributes, setAttributes] = useState<NFTAttribute[]>([{ trait_type: "", value: "" }]);
    const [loading, setLoading] = useState<boolean>(false);
    const [mintSuccess, setMintSuccess] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const SERVICE_FEE = 1.75;

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0];
            if (selectedFile.size > 100 * 1024 * 1024) {
                setError("File tối đa 100MB");
                return;
            }
            setFile(selectedFile);
            const reader = new FileReader();
            reader.onloadend = () => setFilePreview(reader.result as string);
            reader.readAsDataURL(selectedFile);
        }
    };

    const handleAttributeChange = (index: number, field: keyof NFTAttribute, value: string) => {
        const newAttrs = [...attributes];
        newAttrs[index][field] = value;
        setAttributes(newAttrs);
    };

    const addAttribute = () => setAttributes([...attributes, { trait_type: "", value: "" }]);
    const removeAttribute = (index: number) => setAttributes(attributes.filter((_, i) => i !== index));

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        console.log("Put on marketplace:", putOnMarketplace, price ? `${price} ETH` : "No price");
        console.log("Royalties:", royalties + "%");
        console.log("Free minting:", freeMinting);
        console.log("Unlock once purchased:", unlockOncePurchased, unlockableContent);
        console.log("Collection:", selectedCollection);
    };

    return (
        <main className="pt-20 min-h-screen text-gray-100" style={{
            background: "radial-gradient(1200px 600px at 10% 10%, rgba(125,61,254,0.08), transparent), linear-gradient(180deg,#0f0d10,#211b20 60%)",
        }}>
            <div className="mx-auto max-w-screen-xl px-6 py-12">
                <h1 className="text-4xl sm:text-5xl font-extrabold text-white text-center mb-4">
                    Create single collectible
                </h1>
                <p className="text-center text-white/70 mb-8">Single edition on Ethereum</p>

                {/* Wallet Connected Bar */}
                <div className="flex z-10">
                    <WalletConnectedBar />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* ==================== LEFT COLUMN ==================== */}
                    <div>
                        {/* Upload File */}
                        <div className="mb-10 ">
                            <label className="block text-lg font-semibold mb-4 text-white">
                                Upload file <span className="text-red-500">*</span>
                            </label>
                            <div className="border-2 border-dashed border-white/20 rounded-xl p-12 text-center hover:border-white/40 transition-all cursor-pointer relative group">
                                <input
                                    type="file"
                                    id="file-upload"
                                    accept="image/png,image/jpeg,image/gif,image/webp,video/mp4,audio/mp3"
                                    onChange={handleFileChange}
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                />
                                {filePreview ? (
                                    <div className="relative flex items-center gap-3 bg-gray-800/60 backdrop-blur-sm rounded-lg px-4 py-3 border border-gray-700">
                                        {/* Icon theo loại file */}
                                        <div className="text-3xl">
                                            {file?.type.startsWith("image/") ? "🖼️" :
                                                file?.type.startsWith("video/") ? "🎥" :
                                                    file?.type.startsWith("audio/") || file?.type === "audio/mpeg" ? "🎵" :
                                                        "📎"}
                                        </div>

                                        {/* Tên file - tự động xuống dòng nếu dài */}
                                        <p className="text-white text-base flex-1 truncate">
                                            {file?.name}
                                        </p>

                                        {/* Nút xóa */}
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setFile(null);
                                                setFilePreview(null);
                                            }}
                                            className="w-8 h-8 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition text-xl"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <p className="text-white/70 text-lg mb-6">PNG, GIF, WEBP, MP4 or MP3. Max 100MB.</p>
                                        <p className="text-2xl font-semibold text-white group-hover:text-yellow-400 transition">Choose File</p>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Put on marketplace */}
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-lg font-semibold text-white">Put on marketplace</h3>
                                <p className="text-sm text-white/70">Enter price to allow users instantly purchase your NFT</p>
                            </div>
                            <div className={`w-14 h-8 rounded-full relative cursor-pointer transition ${putOnMarketplace ? "bg-purple-600" : "bg-gray-600"}`} onClick={() => setPutOnMarketplace(!putOnMarketplace)}>
                                <div className={`absolute top-1 left-1 w-6 h-6 bg-transparent border border-white rounded-full transition-all duration-300 ${putOnMarketplace ? "translate-x-6" : ""}`} />
                            </div>
                        </div>

                        {putOnMarketplace && (
                            <>
                                <div className="p-6 mb-8 rounded-xl bg-white/5 border border-white/10">
                                    <div className="flex justify-between items-center mb-4">
                                        <label className="text-lg font-medium">Price</label>
                                        <div className="flex items-center gap-3 z-10">
                                            <input
                                                type="number"
                                                step="0.000001"
                                                min="0"
                                                placeholder="Enter price"
                                                value={price}
                                                onChange={(e) => setPrice(e.target.value)}
                                                className="w-32 px-4 py-3 rounded-lg bg-transparent border border-white/10 text-white text-right"
                                            />
                                            <span className="text-white text-lg">ETH</span>
                                        </div>
                                    </div>

                                    <div className="text-sm text-white/70 space-y-2">
                                        <div className="flex justify-between"><span>Price</span><span>{price || "-"} ETH</span></div>
                                        <div className="flex justify-between"><span>Rarible fee</span><span>1.75%</span></div>
                                        <div className="flex justify-between font-medium"><span>You will receive</span><span>{price ? (Number(price) * 0.9825).toFixed(4) : "-"} ETH</span></div>
                                    </div>
                                </div>

                                <div className="p-6 mb-8 rounded-xl bg-white/5 border border-white/10">
                                    <div className="flex justify-between items-center">
                                        <span className="text-white">Date of listing expiration</span>
                                        <select className="bg-transparent text-black border border-white/20 px-4 py-2 rounded-lg z-10">
                                            <option>1 day</option>
                                            <option>3 days</option>
                                            <option>7 days</option>
                                            <option selected>30 days</option>
                                            <option>6 months</option>
                                        </select>
                                    </div>
                                </div>
                            </>
                        )}

                        {/* Unlock once purchased */}
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-lg font-semibold text-purple-400">Unlock once purchased</h3>
                                <p className="text-sm text-white/70">Content will be unlocked after successful transaction</p>
                            </div>
                            <div className={`w-14 h-8 rounded-full relative cursor-pointer transition ${unlockOncePurchased ? "bg-purple-600" : "bg-gray-600"}`} onClick={() => setUnlockOncePurchased(!unlockOncePurchased)}>
                                <div className={`absolute top-1 left-1 w-6 h-6 bg-transparent border border-white rounded-full transition-all duration-300 ${unlockOncePurchased ? "translate-x-6" : ""}`} />
                            </div>
                        </div>

                        {unlockOncePurchased && (
                            <div className="flex flex-col mb-8">
                                <label className="block text-sm text-white/70 mb-2">Unlockable content (optional)</label>
                                <textarea
                                    placeholder="Secret link, password, file..."
                                    value={unlockableContent}
                                    onChange={(e) => setUnlockableContent(e.target.value)}
                                    rows={3}
                                    className="z-10 w-full px-4 py-3 rounded-lg bg-transparent border border-white/10 text-white placeholder-white/60"
                                />
                            </div>
                        )}

                        {/* Choose collection */}
                        {/* <div className="mb-10">
                            <label className="block text-lg font-semibold mb-4 text-white">Choose collection</label>
                            <div className="grid grid-cols-2 gap-6">
                                <div className={`p-8 rounded-xl border-2 transition-all cursor-pointer ${selectedCollection === "create" ? "border-purple-500 bg-purple-900/20" : "border-white/20"}`} onClick={() => setSelectedCollection("create")}>
                                    <div className="flex flex-col items-center text-white">
                                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-5xl font-bold text-white">+</div>
                                        <p className="mt-4 text-lg">Create</p>
                                        <p className="text-sm text-white/70">ERC-721</p>
                                    </div>
                                </div>
                                <div className={`p-8 rounded-xl border-2 transition-all cursor-pointer ${selectedCollection === "rari" ? "border-purple-500 bg-purple-900/20" : "border-white/20"}`} onClick={() => setSelectedCollection("rari")}>
                                    <div className="flex flex-col items-center text-white">
                                        <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center text-4xl">Ξ</div>
                                        <p className="mt-4 text-lg">Rarible x Ethereum</p>
                                        <p className="text-sm text-white/70">RARI</p>
                                    </div>
                                </div>
                            </div>
                        </div> */}

                        {/* Free minting */}
                        <div className="flex items-center justify-between mb-10">
                            <div>
                                <h3 className="text-lg font-semibold text-white">Free minting <span className="text-purple-400">?</span></h3>
                                <p className="text-sm text-white/70">Buyer will pay gas fees for minting</p>
                            </div>
                            <div className={`w-14 h-8 rounded-full relative cursor-pointer transition ${freeMinting ? "bg-purple-600" : "bg-gray-600"}`} onClick={() => setFreeMinting(!freeMinting)}>
                                <div className={`absolute top-1 left-1 w-6 h-6 bg-transparent border border-white rounded-full transition-all duration-300 ${freeMinting ? "translate-x-6" : ""}`} />
                            </div>
                        </div>

                        {/* Name & Description & Royalties */}
                        <div className="space-y-8">
                            <div className="flex flex-col">
                                <label className="block text-lg font-semibold mb-2 text-white">Name <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    placeholder="e.g. “Redeemable T-Shirt with logo”"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="z-10 w-full px-4 py-3 rounded-lg bg-transparent border border-white/20 text-white placeholder-white/60"
                                />
                            </div>

                            <div className="flex flex-col mt-8">
                                <label className="block text-lg font-semibold mb-2 text-white">Description (Optional)</label>
                                <textarea
                                    placeholder="e.g. “After purchasing you'll be able to get the real T-Shirt”"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    rows={4}
                                    className="z-10 w-full px-4 py-3 rounded-lg bg-transparent border border-white/10 text-white placeholder-white/60 "
                                />
                                <p className="text-sm text-white/70 mt-2">With preserved line-breaks</p>
                            </div>

                            <div>
                                <label className="block text-lg font-semibold mb-3 text-white">Royalties</label>
                                <div className="flex gap-3 mb-3">
                                    {[0, 10, 20, 30].map((v) => (
                                        <button
                                            key={v}
                                            type="button"
                                            onClick={() => setRoyalties(v.toString())}
                                            className={`z-10 px-4 py-1.5 rounded-full text-sm ${royalties === v.toString() ? "bg-purple-600 text-white" : "bg-white/10 text-white/70"}`}>
                                            {v}%
                                        </button>
                                    ))}
                                </div>
                                <div className="flex items-center gap-3">
                                    <input
                                        type="number"
                                        min="0"
                                        max="50"
                                        step="0.5"
                                        value={royalties}
                                        onChange={(e) => setRoyalties(e.target.value)}
                                        className="w-32 px-4 py-3 rounded-lg bg-transparent border border-white/10 text-white z-10"
                                    />
                                    <span className="text-white">%</span>
                                </div>
                                <p className="text-sm text-white/70 mt-2">Maximum is 50%</p>
                            </div>
                        </div>

                        {/* Create button */}
                        <button
                            type="submit"
                            disabled={loading || !file || !name || !selectedCollection}
                            className="w-full mt-12 py-5 bg-transparent border border-white/20 text-white text-xl font-bold rounded-full hover:bg-gray-900 transition transform hover:scale-105 disabled:opacity-50">
                            {loading ? "Creating item..." : "Create item"}
                        </button>
                    </div>

                    {/* ==================== RIGHT COLUMN - PREVIEW ==================== */}
                    <div className="lg:fixed lg:top-24 lg:right-4 self-start">
                        <h3 className="text-lg font-semibold mb-4 text-white">Preview</h3>
                        <div className="rounded-xl overflow-hidden border border-white/10 bg-gradient-to-br from-purple-900/5 to-blue-900/5 p-12 min-h-96 flex flex-col items-center justify-center text-white/50">
                            {filePreview ? (
                                <div className="relative">
                                    {file?.type.startsWith("image/") && (
                                        <img src={filePreview} alt="preview" className="max-h-64 mx-auto object-contain rounded-lg" />
                                    )}
                                    {file?.type.startsWith("video/") && (
                                        <video src={filePreview} controls autoPlay loop muted className="max-h-64 mx-auto object-contain rounded-lg" />
                                    )}
                                    {(file?.type.startsWith("audio/") || file?.type === "audio/mpeg") && (
                                        <div className="text-6xl">🎵</div>
                                    )}
                                    <p className="text-white text-base flex-1 truncate">
                                        {file?.name}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); setFile(null); setFilePreview(null); }}
                                        className="bsolute top-3 right-3 w-8 h-8 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-black/80">
                                        ×
                                    </button>
                                </div>
                            ) : (
                                <p className="text-xl leading-tight">Upload file and choose collection to preview your brand new NFT</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
};

export default CreateNFTPage;