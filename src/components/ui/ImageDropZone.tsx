"use client";

import React, { useState, useRef } from "react";
import { CloudUpload, Download, Loader2, RotateCcw, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ImageDropZoneProps {
    currentImageUrl: string;
    onImageUploaded: (url: string) => void;
}

export default function ImageDropZone({ currentImageUrl, onImageUploaded }: ImageDropZoneProps) {
    const [isDragOver, setIsDragOver] = useState(false);
    const [uploading, setUploading] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
    };

    const handleDrop = async (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);

        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            await handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            await handleFile(e.target.files[0]);
        }
    };

    const handleFile = async (file: File) => {
        // Validate type
        if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
            alert("Please upload a PNG, JPG, or WEBP image");
            return;
        }
        // Validate size (5MB)
        if (file.size > 5 * 1024 * 1024) {
            alert("Image must be under 5MB");
            return;
        }

        setUploading(true);

        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await fetch("/api/upload", {
                method: "POST",
                body: formData,
            });

            if (response.ok) {
                const { url } = await response.json();
                onImageUploaded(url);
            } else {
                const error = await response.json();
                alert(`Upload failed: ${error.error || "Unknown error"}`);
            }
        } catch (error) {
            console.error("Upload error:", error);
            alert("Upload failed. Please try again.");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div
            onDragOver={handleDragOver}
            onDragEnter={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => !uploading && inputRef.current?.click()}
            className={`relative w-full h-[320px] rounded-2xl border-2 transition-all duration-200 flex flex-col items-center justify-center cursor-pointer overflow-hidden group
        ${isDragOver
                    ? "border-[#d4af37] bg-[rgba(212,175,55,0.08)] scale-[1.01]"
                    : currentImageUrl
                        ? "border-[rgba(212,175,55,0.15)] bg-[rgba(26,31,58,0.3)] border-solid"
                        : "border-dashed border-[rgba(212,175,55,0.3)] bg-[rgba(26,31,58,0.3)]"
                }
      `}
        >
            <input
                type="file"
                ref={inputRef}
                onChange={handleFileSelect}
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                disabled={uploading}
            />

            <AnimatePresence mode="wait">
                {uploading ? (
                    <motion.div
                        key="uploading"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col items-center gap-3 text-gold"
                    >
                        <Loader2 size={48} className="animate-spin" />
                        <span className="font-bold tracking-wider animate-pulse">UPLOADING...</span>
                    </motion.div>
                ) : currentImageUrl ? (
                    <motion.div
                        key="preview"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="flex flex-col items-center gap-4 w-full h-full p-4"
                    >
                        <div className="relative w-[200px] h-[280px] rounded-xl overflow-hidden shadow-2xl border border-white/10 group-hover:scale-[1.02] transition-transform duration-300">
                            <img
                                src={currentImageUrl}
                                alt="Card Preview"
                                className="w-full h-full object-cover"
                            />
                            {/* Hover overlay for drag hint even with image */}
                            {isDragOver && (
                                <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm">
                                    <span className="text-gold font-bold uppercase tracking-widest">Drop to Replace</span>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                            <button
                                onClick={() => inputRef.current?.click()}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/5 border border-white/10 text-xs text-white hover:border-[#d4af37] hover:text-[#d4af37] transition-colors"
                            >
                                <RotateCcw size={12} />
                                Change
                            </button>
                            <button
                                onClick={() => onImageUploaded("")}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/5 border border-white/10 text-xs text-white hover:border-[#ff1744] hover:text-[#ff1744] transition-colors"
                            >
                                <Trash2 size={12} />
                                Remove
                            </button>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="empty"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col items-center text-center p-6"
                    >
                        <div className={`mb-4 transition-transform duration-200 ${isDragOver ? 'scale-110' : ''}`}>
                            {isDragOver ? (
                                <Download size={48} className="text-[#d4af37]" />
                            ) : (
                                <CloudUpload size={48} className="text-[#d4af37]" />
                            )}
                        </div>

                        <h3 className={`text-[15px] font-medium mb-1 transition-colors ${isDragOver ? 'text-[#d4af37]' : 'text-white'}`}>
                            {isDragOver ? "Drop it here!" : "Drag & drop your card image here"}
                        </h3>

                        <p className="text-[13px] text-gray-400 mb-2">
                            or click to browse files
                        </p>

                        <span className="text-[10px] text-gray-500 font-medium bg-white/5 px-2 py-1 rounded">
                            PNG, JPG, WEBP • Max 5MB
                        </span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
