"use client";

import React from "react";

interface SkeletonCardProps {
    size?: "sm" | "md" | "lg";
    className?: string;
}

const sizes = {
    sm: { width: 180, height: 260 },
    md: { width: 240, height: 340 },
    lg: { width: 360, height: 500 },
};

export function SkeletonCard({ size = "md", className = "" }: SkeletonCardProps) {
    const { width, height } = sizes[size];

    return (
        <div
            className={`relative overflow-hidden rounded-xl ${className}`}
            style={{
                width: `${width}px`,
                height: `${height}px`,
                background: "#1a1f3a",
            }}
        >
            {/* Shimmer effect */}
            <div
                className="absolute inset-0"
                style={{
                    background:
                        "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.04) 50%, transparent 100%)",
                    animation: "shimmer 1.5s infinite",
                }}
            />
            <style jsx>{`
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
        </div>
    );
}

export function SkeletonRect({
    width,
    height,
    className = "",
}: {
    width: string;
    height: string;
    className?: string;
}) {
    return (
        <div
            className={`relative overflow-hidden rounded-xl ${className}`}
            style={{
                width,
                height,
                background: "#1a1f3a",
            }}
        >
            <div
                className="absolute inset-0"
                style={{
                    background:
                        "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.04) 50%, transparent 100%)",
                    animation: "shimmer 1.5s infinite",
                }}
            />
            <style jsx>{`
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
        </div>
    );
}

export default SkeletonCard;
