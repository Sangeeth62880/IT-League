"use client";

import React from "react";
import type { CardSize } from "@/types";
import { CARD_DIMENSIONS } from "@/types";

export interface CardBackProps {
    size?: CardSize;
    className?: string;
}

export function CardBack({ size = "md", className = "" }: CardBackProps) {
    const dimensions = CARD_DIMENSIONS[size];

    return (
        <div
            className={`relative select-none ${className}`}
            style={{
                width: dimensions.width,
                height: dimensions.height,
            }}
        >
            {/* Main Card Container with floating animation */}
            <div
                className="relative w-full h-full rounded-xl overflow-hidden card-back-float"
                style={{
                    background: "linear-gradient(135deg, #0a1628 0%, #162447 100%)",
                    boxShadow: "0 0 30px rgba(212, 175, 55, 0.4), 0 20px 40px rgba(0,0,0,0.4)",
                }}
            >
                {/* Geometric pattern overlay */}
                <div className="absolute inset-0 opacity-20">
                    <svg
                        width="100%"
                        height="100%"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <defs>
                            <pattern
                                id="hexPattern"
                                x="0"
                                y="0"
                                width="40"
                                height="46"
                                patternUnits="userSpaceOnUse"
                            >
                                <polygon
                                    points="20,0 40,11.5 40,34.5 20,46 0,34.5 0,11.5"
                                    fill="none"
                                    stroke="#2a3a5a"
                                    strokeWidth="1"
                                />
                            </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#hexPattern)" />
                    </svg>
                </div>

                {/* Diagonal lines pattern */}
                <div
                    className="absolute inset-0 opacity-10"
                    style={{
                        backgroundImage: `repeating-linear-gradient(
              45deg,
              transparent,
              transparent 10px,
              rgba(212, 175, 55, 0.1) 10px,
              rgba(212, 175, 55, 0.1) 12px
            )`,
                    }}
                />

                {/* Gold border */}
                <div
                    className="absolute inset-2 rounded-lg pointer-events-none"
                    style={{
                        border: "2px solid rgba(212, 175, 55, 0.5)",
                    }}
                />

                {/* Center emblem container */}
                <div className="absolute inset-0 flex items-center justify-center">
                    {/* Outer ring */}
                    <div
                        className="relative flex items-center justify-center card-back-pulse"
                        style={{
                            width: size === "sm" ? 80 : size === "lg" ? 180 : 120,
                            height: size === "sm" ? 80 : size === "lg" ? 180 : 120,
                            borderRadius: "50%",
                            background: "linear-gradient(135deg, #d4af37 0%, #8b6914 100%)",
                            boxShadow: "0 0 30px rgba(212, 175, 55, 0.5), inset 0 0 20px rgba(0,0,0,0.3)",
                        }}
                    >
                        {/* Inner circle */}
                        <div
                            className="flex items-center justify-center"
                            style={{
                                width: "80%",
                                height: "80%",
                                borderRadius: "50%",
                                background: "linear-gradient(135deg, #0a1628 0%, #1a2a4a 100%)",
                                border: "2px solid rgba(212, 175, 55, 0.6)",
                            }}
                        >
                            {/* Football/star icon */}
                            <div
                                className="text-center"
                                style={{
                                    fontSize: size === "sm" ? "1.5rem" : size === "lg" ? "3.5rem" : "2.5rem",
                                }}
                            >
                                ⚽
                            </div>
                        </div>
                    </div>
                </div>

                {/* Corner decorations */}
                {["top-left", "top-right", "bottom-left", "bottom-right"].map((corner) => (
                    <div
                        key={corner}
                        className={`absolute ${corner.includes("top") ? "top-4" : "bottom-4"} ${corner.includes("left") ? "left-4" : "right-4"
                            }`}
                        style={{
                            width: size === "sm" ? 12 : size === "lg" ? 24 : 16,
                            height: size === "sm" ? 12 : size === "lg" ? 24 : 16,
                        }}
                    >
                        <div
                            className="w-full h-full"
                            style={{
                                borderTop: corner.includes("top") ? "2px solid rgba(212, 175, 55, 0.6)" : "none",
                                borderBottom: corner.includes("bottom") ? "2px solid rgba(212, 175, 55, 0.6)" : "none",
                                borderLeft: corner.includes("left") ? "2px solid rgba(212, 175, 55, 0.6)" : "none",
                                borderRight: corner.includes("right") ? "2px solid rgba(212, 175, 55, 0.6)" : "none",
                            }}
                        />
                    </div>
                ))}

                {/* "IT SUPER LEAGUE" text at bottom */}
                <div
                    className="absolute bottom-4 left-0 right-0 text-center font-bold uppercase tracking-widest"
                    style={{
                        color: "rgba(212, 175, 55, 0.7)",
                        fontSize: size === "sm" ? "0.5rem" : size === "lg" ? "0.9rem" : "0.65rem",
                        fontFamily: "var(--font-teko)",
                    }}
                >
                    IT SUPER LEAGUE
                </div>
            </div>

            {/* Animations */}
            <style jsx>{`
        .card-back-float {
          animation: float 2s ease-in-out infinite;
        }

        .card-back-pulse {
          animation: pulse-glow 2s ease-in-out infinite;
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-5px);
          }
        }

        @keyframes pulse-glow {
          0%, 100% {
            box-shadow: 0 0 30px rgba(212, 175, 55, 0.5), inset 0 0 20px rgba(0,0,0,0.3);
          }
          50% {
            box-shadow: 0 0 50px rgba(212, 175, 55, 0.8), inset 0 0 20px rgba(0,0,0,0.3);
          }
        }
      `}</style>
        </div>
    );
}

export default CardBack;
