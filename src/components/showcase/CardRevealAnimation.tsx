"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useSound } from "@/lib/useSound";
import { FifaCard } from "@/components/cards/FifaCard";
import { cn } from "@/lib/utils";

// Types
export interface CardRevealProps {
    currentPlayer: any; // Using any to match existing usage, ideally should be Player type
    onComplete?: () => void;
}

type Phase = "IDLE" | "PREPARATION" | "REVEAL" | "SHOWCASE";

// Helper for tiered colors
const TIER_COLORS = {
    GOLD: {
        primary: "#d4af37",
        glow: "rgba(212, 175, 55, 0.6)",
        particles: ["#d4af37", "#fcf5c5", "#ffffff"]
    },
    SILVER: {
        primary: "#c0c0c0",
        glow: "rgba(192, 192, 192, 0.6)",
        particles: ["#c0c0c0", "#e0e0e0", "#ffffff"]
    },
    ICONIC: {
        primary: "#00e5ff",
        glow: "rgba(0, 229, 255, 0.6)",
        particles: ["#00e5ff", "#ffffff", "#7b2ff7"]
    }
};

export default function CardRevealAnimation({ currentPlayer, onComplete }: CardRevealProps) {
    const { play } = useSound();
    const containerRef = useRef<HTMLDivElement>(null);
    const [phase, setPhase] = useState<Phase>("IDLE");
    const [isMobile, setIsMobile] = useState(false);
    const timelineRef = useRef<gsap.core.Timeline | null>(null);
    const lastPlayerIdRef = useRef<number | null>(null);

    // Determines card type safely
    const cardType = (currentPlayer?.cardType || "GOLD") as keyof typeof TIER_COLORS;
    const tier = TIER_COLORS[cardType] || TIER_COLORS.GOLD;

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    useEffect(() => {
        if (!containerRef.current || !currentPlayer) return;

        // Prevent re-running animation if it's the same player (e.g. status update)
        if (lastPlayerIdRef.current === currentPlayer.id) return;
        lastPlayerIdRef.current = currentPlayer.id;

        // Cleanup previous timeline
        if (timelineRef.current) timelineRef.current.kill();
        const ctx = gsap.context(() => { }, containerRef); // Scope for GSAP

        const tl = gsap.timeline({
            onComplete: () => {
                setPhase("SHOWCASE");
                if (onComplete) onComplete();
            }
        });
        timelineRef.current = tl;

        // Selectors
        const stage = containerRef.current;
        const cardContainer = stage.querySelector(".card-container") as HTMLElement;
        const nameText = stage.querySelector(".name-text");
        const nameLine = stage.querySelector(".name-line");
        const badgePos = stage.querySelector(".badge-pos");
        const badgeRating = stage.querySelector(".badge-rating");
        const badgePrice = stage.querySelector(".badge-price");
        const fogLayers = stage.querySelectorAll(".fog-layer");
        const particlesContainer = stage.querySelector(".particles-container");

        // Initial Setters
        gsap.set(cardContainer, { autoAlpha: 0, scale: 0.8 });
        gsap.set([nameText, nameLine, badgePos, badgeRating, badgePrice], { autoAlpha: 0 });

        // Phase 1: Preparation (Common start)
        setPhase("PREPARATION");
        play("buildup"); // Start ambient/buildup sound

        // ----------------------------------------------------------------
        // ANIMATION BRANCHING BASED ON TIER
        // ----------------------------------------------------------------

        if (cardType === "GOLD") {
            // ============================================================
            // GOLD: The Grand Entrance
            // ============================================================

            // 1. Spotlights & Atmosphere
            const spotlights = stage.querySelectorAll(".spotlight");
            tl.to(spotlights, { autoAlpha: 1, duration: 1.5, stagger: 0.2 });

            // 2. Card Descent
            tl.set(cardContainer, { y: -600, scale: 0.6, autoAlpha: 0.3, rotationX: 0, rotationY: 0, rotationZ: -2, filter: "blur(4px)" });

            tl.to(cardContainer, {
                y: -100, scale: 0.8, autoAlpha: 0.8, rotationZ: 1, filter: "blur(1px)",
                duration: 1.5, ease: "power1.out"
            }, "+=0.5");

            // 3. Landing & Impact
            tl.add(() => play("reveal"), "-=0.5");
            tl.to(cardContainer, {
                y: 20, scale: 1.02, autoAlpha: 1, rotationZ: 0, filter: "blur(0px)",
                duration: 1.5, ease: "power2.out"
            });

            // Settle bounce
            tl.add(() => play("cardFlip")); // Impact sound
            tl.to(cardContainer, {
                y: 0, scale: 1,
                duration: 0.5, ease: "back.out(2.0)"
            });

            // Screen shake
            tl.to(stage, { y: 2, duration: 0.05, yoyo: true, repeat: 3 }, "-=0.5");

        } else if (cardType === "SILVER") {
            // ============================================================
            // SILVER: The Ethereal Materialization
            // ============================================================

            // 1. Fog Atmosphere
            tl.to(fogLayers, { autoAlpha: 0.4, duration: 2.0, stagger: 0.3 });

            // 2. Materialization (Ghost to Solid)
            tl.set(cardContainer, { scale: 1, autoAlpha: 0, filter: "blur(20px)", y: 0 });

            // Ghostly flicker
            tl.to(cardContainer, {
                autoAlpha: 0.3, filter: "blur(10px)", duration: 1.5, ease: "power1.inOut",
                onStart: () => {
                    // Random flicker effect
                    gsap.to(cardContainer, { opacity: 0.1, duration: 0.1, repeat: 5, yoyo: true });
                }
            });

            // Solidify
            tl.add(() => play("reveal"));
            tl.to(cardContainer, {
                autoAlpha: 1, filter: "blur(0px)", duration: 1.5, ease: "power2.out"
            });

            // Pulse on complete
            tl.to(cardContainer, { scale: 1.05, duration: 0.2, yoyo: true, repeat: 1 });
            tl.add(() => play("cardFlip")); // Chime sound proxy

        } else if (cardType === "ICONIC") {
            // ============================================================
            // ICONIC: The Dimensional Arrival
            // ============================================================

            // 1. Glitch & Rift
            const rift = stage.querySelector(".rift");
            tl.to(rift, { height: 400, width: 2, duration: 0.8, ease: "power2.in" });
            tl.to(rift, { width: 250, duration: 1.2, ease: "power2.out" });
            tl.add(() => play("buildup")); // Electrical hum

            // 2. Emerge from Rift
            tl.set(cardContainer, { scale: 0.3, autoAlpha: 0, filter: "blur(15px) brightness(2)" });

            tl.to(cardContainer, {
                autoAlpha: 1, scale: 0.85, filter: "blur(0px) brightness(1)",
                duration: 2.0, ease: "power2.out"
            }, "-=0.5");

            // 3. Rift Collapse & Explosion
            tl.to(rift, { width: 0, height: 0, duration: 0.4, ease: "power3.in" });

            tl.add(() => play("reveal")); // Boom
            tl.to(cardContainer, {
                scale: 1.1, duration: 0.3, ease: "power3.out"
            });
            tl.to(cardContainer, {
                scale: 1, duration: 0.8, ease: "elastic.out(1, 0.5)"
            });

            // Massive Shake
            tl.to(stage, { x: 5, y: 5, duration: 0.05, yoyo: true, repeat: 8 }, "-=1.1");
        }

        // ============================================================
        // COMMON: Info Reveal (After card lands)
        // ============================================================
        setPhase("REVEAL");

        // Aura Rings
        const rings = stage.querySelectorAll(".aura-ring");
        tl.to(rings, { autoAlpha: 0.4, scale: 1.1, stagger: 0.2, duration: 1.5, ease: "power2.out" }, "-=0.5");

        // Name
        tl.set(nameLine, { width: 0, autoAlpha: 1 });
        tl.to(nameLine, { width: 280, duration: 0.6, ease: "power2.out" });
        tl.fromTo(nameText,
            { y: 30, autoAlpha: 0, scale: 0.9 },
            { y: 0, autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(1.7)" }
        );

        // Stats
        tl.fromTo(badgePos, { x: -30, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.4 });
        tl.fromTo(badgeRating, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.4, ease: "back.out(2)" });
        tl.fromTo(badgePrice, { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4 });

        // Continuous Floating Loop after reveal
        tl.to(cardContainer, {
            y: "+=10", duration: 2.5, repeat: -1, yoyo: true, ease: "sine.inOut"
        });

        // Add particles dynamically (simplified for React/GSAP integration)
        // Ideally we'd use a dedicated particle system, but CSS + GSAP stagger works for MVP

        return () => {
            if (timelineRef.current) timelineRef.current.kill();
            ctx.revert();
        }

    }, [currentPlayer, play, onComplete, cardType]);

    if (!currentPlayer) return null;

    return (
        <div ref={containerRef} className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden bg-[#050810]" style={{ perspective: "1200px" }}>

            {/* AMBIENT LAYERS */}

            {/* Gold Spotlights */}
            {cardType === "GOLD" && (
                <>
                    <div className="spotlight absolute top-0 left-1/4 w-[400px] h-[600px] bg-gradient-radial from-gold/10 to-transparent opacity-0 transform -translate-x-1/2 pointer-events-none origin-top rotate-12" />
                    <div className="spotlight absolute top-0 right-1/4 w-[400px] h-[600px] bg-gradient-radial from-gold/10 to-transparent opacity-0 transform translate-x-1/2 pointer-events-none origin-top -rotate-12" />
                </>
            )}

            {/* Silver Fog */}
            {cardType === "SILVER" && (
                <>
                    <div className="fog-layer absolute inset-0 bg-gradient-radial from-silver/5 to-transparent opacity-0 pointer-events-none" />
                    <div className="fog-layer absolute bottom-0 w-full h-1/2 bg-gradient-to-t from-silver/10 to-transparent opacity-0 pointer-events-none" />
                </>
            )}

            {/* Iconic Rift/Glitch */}
            {cardType === "ICONIC" && (
                <>
                    <div className="rift absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-radial from-white via-cyan-500/50 to-transparent opacity-100 z-10 pointer-events-none mix-blend-screen" style={{ width: 0, height: 0, boxShadow: "0 0 50px cyan" }} />
                    <div className="absolute inset-0 bg-cyan-900/5 opacity-0 animate-pulse pointer-events-none" />
                </>
            )}

            {/* Particles Container */}
            <div className="particles-container absolute inset-0 pointer-events-none overflow-hidden">
                {/* We can spawn CSS particles here if needed, but for performance we keep it minimal or use GSAP to inject */}
            </div>

            {/* STAGE CONTENT */}
            <div className="relative z-20 flex flex-col items-center">

                {/* Aura Rings (Behind Card) */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[calc(50%+40px)] w-full h-full flex items-center justify-center -z-10 pointer-events-none">
                    {[1, 2, 3].map(i => {
                        const baseW = isMobile ? 240 : 360;
                        const baseH = isMobile ? 340 : 500;
                        return (
                            <div key={i} className="aura-ring absolute rounded-xl border opacity-0"
                                style={{
                                    width: `${baseW + i * (isMobile ? 20 : 40)}px`,
                                    height: `${baseH + i * (isMobile ? 20 : 40)}px`,
                                    borderColor: tier.glow
                                }}
                            />
                        );
                    })}
                </div>

                {/* THE CARD */}
                <div className="card-container transform-gpu will-change-transform mb-8">
                    <FifaCard
                        player={currentPlayer}
                        size={isMobile ? "md" : "lg"}
                        interactive={false} // Disable tilt during animation
                        disableTilt={true}
                        className="shadow-2xl"
                    />
                </div>

                {/* INFO REVEAL */}
                <div className="flex flex-col items-center gap-1 z-30">
                    {/* Name */}
                    <div className="flex flex-col items-center gap-2 mb-4">
                        <div className="name-line h-[1px] bg-gradient-to-r from-transparent via-white to-transparent opacity-0" />
                        <h1 className="name-text text-5xl md:text-6xl font-oswald font-bold text-white uppercase tracking-wider opacity-0"
                            style={{ textShadow: `0 0 30px ${tier.glow}` }}>
                            {currentPlayer.name}
                        </h1>
                    </div>

                    {/* Stats Row */}
                    <div className="flex items-center gap-6">
                        {/* Position */}
                        <div className={cn(
                            "badge-pos px-4 py-1.5 rounded-md font-teko text-xl font-bold border border-white/20 opacity-0 bg-black/40 backdrop-blur-sm",
                            getPositionColor(currentPlayer.position)
                        )}>
                            {currentPlayer.position}
                        </div>

                        {/* Rating */}
                        <div className="badge-rating flex flex-col items-center opacity-0">
                            <span className="text-6xl font-orbitron font-bold" style={{ color: tier.primary, textShadow: `0 0 20px ${tier.glow}` }}>
                                {currentPlayer.overallRating}
                            </span>
                        </div>

                        {/* Price */}
                        <div className="badge-price flex flex-col items-start opacity-0">
                            <span className="text-[10px] text-gray-400 uppercase tracking-widest">Base Price</span>
                            <span className="font-orbitron text-2xl text-white">₹{currentPlayer.basePrice}</span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}

// Utility to get position colors
function getPositionColor(pos: string) {
    if (["GK"].includes(pos)) return "text-yellow-400 border-yellow-400/30";
    if (["CB", "LB", "RB", "LWB", "RWB"].includes(pos)) return "text-green-400 border-green-400/30";
    if (["CDM", "CM", "CAM", "LM", "RM"].includes(pos)) return "text-blue-400 border-blue-400/30";
    return "text-red-400 border-red-400/30"; // Forwards
}
