"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import Image from "next/image";
import type { Player, Team, CardSize } from "@/types";
import { CARD_DIMENSIONS } from "@/types";

export interface FifaCardProps {
    player: Player;
    size?: CardSize;
    statusOverlay?: "available" | "sold" | "unsold";
    teamInfo?: Team;
    interactive?: boolean;
    disableTilt?: boolean;
    onClick?: () => void;
    className?: string;
}

// Card type glow colors
const cardTypeGlows = {
    GOLD: {
        color: "#d4af37",
        shadow: "0 0 20px rgba(212, 175, 55, 0.5)",
        shadowHover: "0 0 40px rgba(212, 175, 55, 0.8), 0 0 60px rgba(212, 175, 55, 0.4)",
    },
    SILVER: {
        color: "#c0c0c0",
        shadow: "0 0 20px rgba(192, 192, 192, 0.5)",
        shadowHover: "0 0 40px rgba(192, 192, 192, 0.8), 0 0 60px rgba(192, 192, 192, 0.4)",
    },
    BRONZE: {
        color: "#cd7f32",
        shadow: "0 0 20px rgba(205, 127, 50, 0.5)",
        shadowHover: "0 0 40px rgba(205, 127, 50, 0.8), 0 0 60px rgba(205, 127, 50, 0.4)",
    },
    ICONIC: {
        color: "#00e5ff",
        shadow: "0 0 25px rgba(0, 229, 255, 0.6)",
        shadowHover: "0 0 50px rgba(0, 229, 255, 0.9), 0 0 80px rgba(0, 229, 255, 0.5)",
    },
};

export function FifaCard({
    player,
    size = "md",
    statusOverlay,
    teamInfo,
    interactive = true,
    disableTilt = false,
    onClick,
    className = "",
}: FifaCardProps) {
    const cardRef = useRef<HTMLDivElement>(null);
    const [rotation, setRotation] = useState({ x: 0, y: 0 });
    const [isHovered, setIsHovered] = useState(false);

    const dimensions = CARD_DIMENSIONS[size];
    const glow = cardTypeGlows[player.cardType as keyof typeof cardTypeGlows] || cardTypeGlows.GOLD;

    // 3D tilt effect on mouse move
    const handleMouseMove = useCallback(
        (e: React.MouseEvent<HTMLDivElement>) => {
            if (!interactive || disableTilt || !cardRef.current) return;

            const rect = cardRef.current.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            // Calculate rotation (max 15 degrees)
            const rotateY = ((x - centerX) / centerX) * 15;
            const rotateX = ((centerY - y) / centerY) * 15;

            setRotation({ x: rotateX, y: rotateY });
        },
        [interactive]
    );

    const handleMouseEnter = useCallback(() => {
        if (interactive && !disableTilt) setIsHovered(true);
    }, [interactive, disableTilt]);

    const handleMouseLeave = useCallback(() => {
        if (interactive) {
            setIsHovered(false);
            setRotation({ x: 0, y: 0 });
        }
    }, [interactive]);

    // Reset rotation if tilt becomes disabled
    useEffect(() => {
        if (disableTilt) {
            setRotation({ x: 0, y: 0 });
            setIsHovered(false);
        }
    }, [disableTilt]);

    // Determine the card image source
    const cardImageSrc = player.cardImageUrl || player.photoUrl || "/images/card-placeholder.png";

    // Apply grayscale for unsold status
    const imageFilter = statusOverlay === "unsold" ? "grayscale(100%)" : "none";

    return (
        <div
            ref={cardRef}
            className={`relative select-none cursor-pointer ${className}`}
            style={{
                width: dimensions.width,
                height: dimensions.height,
                perspective: "1000px",
                willChange: "transform",
            }}
            onMouseMove={handleMouseMove}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onClick={onClick}
        >
            {/* Main Card Container */}
            <div
                className="relative w-full h-full rounded-xl overflow-hidden"
                style={{
                    transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
                    transition: isHovered ? "transform 0.1s ease-out" : "transform 0.4s ease-out",
                    boxShadow: isHovered ? glow.shadowHover : glow.shadow,
                    transformStyle: "preserve-3d",
                    willChange: "transform, box-shadow",
                }}
            >
                {/* Card Image */}
                <div
                    className="relative w-full h-full"
                    style={{ filter: imageFilter }}
                >
                    <Image
                        src={cardImageSrc}
                        alt={player.name}
                        fill
                        className="object-cover rounded-xl"
                        sizes={`${dimensions.width}px`}
                        priority={size === "lg"}
                    />
                </div>

                {/* Holographic sheen overlay (visible on hover) */}
                {isHovered && interactive && (
                    <div
                        className="absolute inset-0 pointer-events-none rounded-xl"
                        style={{
                            background: `linear-gradient(${135 + rotation.y * 2}deg, 
                transparent 20%, 
                rgba(255,255,255,0.15) 45%, 
                rgba(255,255,255,0.25) 50%, 
                rgba(255,255,255,0.15) 55%, 
                transparent 80%)`,
                            transform: `translateX(${rotation.y * 2}px)`,
                        }}
                    />
                )}

                {/* Iconic card shimmer effect (continuous animation) */}
                {player.cardType === "ICONIC" && (
                    <div
                        className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl iconic-shimmer"
                    />
                )}

                {/* Iconic card pulsing glow border */}
                {player.cardType === "ICONIC" && (
                    <div
                        className="absolute inset-0 pointer-events-none rounded-xl iconic-glow"
                    />
                )}

                {/* SOLD Overlay */}
                {statusOverlay === "sold" && teamInfo && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center rounded-xl">
                        {/* Team color wash */}
                        <div
                            className="absolute inset-0"
                            style={{
                                backgroundColor: teamInfo.primaryColor,
                                opacity: 0.2,
                            }}
                        />

                        {/* Team logo watermark */}
                        <div
                            className="absolute inset-0 flex items-center justify-center opacity-40"
                        >
                            <div
                                className="text-6xl"
                                style={{ fontSize: size === "sm" ? "3rem" : size === "lg" ? "8rem" : "5rem" }}
                            >
                                ⚽
                            </div>
                        </div>

                        {/* SOLD badge */}
                        <div
                            className="absolute top-3 right-3 px-3 py-1 rounded font-bold uppercase rotate-12"
                            style={{
                                backgroundColor: "#00e676",
                                color: "white",
                                fontSize: size === "sm" ? "0.6rem" : size === "lg" ? "1rem" : "0.75rem",
                                fontFamily: "var(--font-teko)",
                                boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
                            }}
                        >
                            SOLD
                        </div>

                        {/* Team name */}
                        <div
                            className="absolute bottom-3 left-0 right-0 text-center font-bold"
                            style={{
                                color: "white",
                                fontSize: size === "sm" ? "0.7rem" : size === "lg" ? "1.2rem" : "0.9rem",
                                fontFamily: "var(--font-teko)",
                                textShadow: "0 2px 4px rgba(0,0,0,0.8)",
                            }}
                        >
                            {teamInfo.name}
                        </div>
                    </div>
                )}

                {/* UNSOLD Overlay */}
                {statusOverlay === "unsold" && (
                    <div className="absolute inset-0 flex items-center justify-center rounded-xl">
                        {/* Dark overlay */}
                        <div className="absolute inset-0 bg-black/30" />

                        {/* UNSOLD stamp */}
                        <div
                            className="px-4 py-2 -rotate-12 font-bold uppercase"
                            style={{
                                backgroundColor: "rgba(255, 23, 68, 0.9)",
                                color: "white",
                                fontSize: size === "sm" ? "1rem" : size === "lg" ? "2rem" : "1.4rem",
                                fontFamily: "var(--font-teko)",
                                boxShadow: "0 4px 16px rgba(0,0,0,0.4)",
                                border: "2px solid rgba(255,255,255,0.3)",
                            }}
                        >
                            UNSOLD
                        </div>
                    </div>
                )}
            </div>

            {/* Styles for iconic effects */}
            <style jsx>{`
        .iconic-shimmer::before {
          content: "";
          position: absolute;
          top: 0;
          left: -100%;
          width: 50%;
          height: 100%;
          background: linear-gradient(
            120deg,
            transparent 0%,
            rgba(0, 229, 255, 0.1) 40%,
            rgba(0, 229, 255, 0.3) 50%,
            rgba(0, 229, 255, 0.1) 60%,
            transparent 100%
          );
          animation: shimmer 3s infinite linear;
        }

        .iconic-glow {
          box-shadow: inset 0 0 15px rgba(0, 229, 255, 0.4);
          border: 1px solid rgba(0, 229, 255, 0.6);
          animation: pulse-glow 2s infinite ease-in-out;
        }

        @keyframes shimmer {
          0% {
            left: -100%;
          }
          100% {
            left: 200%;
          }
        }

        @keyframes pulse-glow {
          0%, 100% {
            box-shadow: inset 0 0 15px rgba(0, 229, 255, 0.4);
          }
          50% {
            box-shadow: inset 0 0 25px rgba(0, 229, 255, 0.7);
          }
        }
      `}</style>
        </div>
    );
}

export default FifaCard;
