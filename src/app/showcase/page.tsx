"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";
import type { Player } from "@/types";
import {
    createRevealTimeline,
    ensureCardVisible,
    killPersistentAnimations
} from "@/lib/revealAnimations";
import {
    buildRevealQueue,
    getRevealAnimationType,
    RevealQueueResult,
    RevealSection,
    getUnrevealedInSection,
    getRandomUnrevealedInSection,
    findActiveSection
} from "@/lib/revealQueue";

// --- Types ---
type Phase = "idle" | "reveal" | "showcase";

export default function ShowcasePage() {
    // --- State ---
    const [mounted, setMounted] = useState(false);
    const [queueData, setQueueData] = useState<RevealQueueResult | null>(null);
    const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
    const [currentSection, setCurrentSection] = useState<RevealSection | null>(null);

    // Showcase State
    const [phase, setPhase] = useState<Phase>("idle");
    const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);

    // --- Refs ---
    const stageRef = useRef<HTMLDivElement>(null);
    const particleContainerRef = useRef<HTMLDivElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const currentTimeline = useRef<gsap.core.Timeline | null>(null);
    const safetyTimerRef = useRef<NodeJS.Timeout | null>(null);

    // --- Effects ---
    useEffect(() => {
        setMounted(true);
        fetch("/api/players")
            .then(res => res.json())
            .then(data => {
                const queueRes = buildRevealQueue(data);
                setQueueData(queueRes);
                if (queueRes.sections.length > 0) {
                    setCurrentSection(queueRes.sections[0]);
                }
            })
            .catch(err => console.error("Failed to load players", err));

        return () => {
            currentTimeline.current?.kill();
            if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
            killPersistentAnimations();
            gsap.killTweensOf("*");
        };
    }, []);

    // Auto-advance section when current is depleted
    useEffect(() => {
        if (!queueData) return;
        const activeSection = findActiveSection(queueData.sections, queueData.queue, revealedIds);
        if (activeSection) {
            setCurrentSection(activeSection);
        } else if (queueData.sections.length > 0) {
            // All sections done
            setCurrentSection(null);
        }
    }, [revealedIds, queueData]);

    // --- Remaining count ---
    const remainingCount = useCallback(() => {
        if (!queueData || !currentSection) return 0;
        return getUnrevealedInSection(queueData.queue, currentSection, revealedIds).length;
    }, [queueData, currentSection, revealedIds]);

    const remaining = remainingCount();

    // All sections done?
    const allDone = !currentSection && queueData !== null && queueData.sections.length > 0;

    // --- The ONE reveal handler (local, no API) ---
    const handleReveal = useCallback(() => {
        if (!queueData || !currentSection || phase === "reveal") return;

        const randomPlayer = getRandomUnrevealedInSection(queueData.queue, currentSection, revealedIds);
        if (!randomPlayer) return;

        // Mark as revealed
        setRevealedIds(prev => new Set([...prev, String(randomPlayer.id)]));
        setCurrentPlayer(randomPlayer);
        setPhase("reveal");

        // Clear previous
        if (currentTimeline.current) currentTimeline.current.kill();
        if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
        killPersistentAnimations();
        if (particleContainerRef.current) particleContainerRef.current.innerHTML = "";
        gsap.killTweensOf("*");

        // Safety net
        safetyTimerRef.current = setTimeout(() => {
            if (cardRef.current) {
                console.warn("Safety timer triggered! Forcing visibility.");
                ensureCardVisible(cardRef.current);
                setPhase("showcase");
            }
        }, 8000);

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                if (!cardRef.current || !stageRef.current || !particleContainerRef.current) return;

                const animationType = getRevealAnimationType(randomPlayer);

                currentTimeline.current = createRevealTimeline(
                    animationType,
                    {
                        card: cardRef.current,
                        stage: stageRef.current,
                        particleContainer: particleContainerRef.current
                    },
                    randomPlayer,
                    () => {
                        if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
                        setPhase("showcase");
                    }
                );
            });
        });
    }, [queueData, currentSection, revealedIds, phase]);

    if (!mounted) {
        return <div className="min-h-screen bg-black flex items-center justify-center text-white/50">Loading Arena...</div>;
    }

    return (
        <div className="relative min-h-[calc(100vh-70px)] bg-[#050810] overflow-hidden font-sans select-none">

            {/* ================= STAGE AREA ================= */}
            <div
                ref={stageRef}
                className="absolute inset-0 h-[calc(100vh-70px)] transition-colors duration-1000 overflow-hidden bg-[#050810] flex items-center justify-center"
                style={{ perspective: "1200px" }}
            >
                {/* Particle Container */}
                <div ref={particleContainerRef} className="absolute inset-0 pointer-events-none z-10" />

                {/* IDLE STATE */}
                {phase === "idle" && !currentPlayer && (
                    <div className="z-20 text-center animate-pulse">
                        <h1 className="text-4xl md:text-6xl font-teko font-bold text-transparent bg-clip-text bg-gradient-to-b from-gold via-yellow-200 to-gold tracking-[0.2em]">
                            IT SUPER LEAGUE
                        </h1>
                        <p className="mt-4 text-white/30 tracking-[0.5em] text-sm uppercase">Waiting for Reveal</p>
                    </div>
                )}

                {/* CARD */}
                {currentPlayer && (
                    <div
                        ref={cardRef}
                        style={{ visibility: "hidden", opacity: 0, transformStyle: "preserve-3d" }}
                        className="w-[clamp(220px,28vw,360px)] aspect-[360/500] z-30"
                    >
                        {currentPlayer.cardImageUrl ? (
                            <img
                                src={currentPlayer.cardImageUrl}
                                alt={currentPlayer.name}
                                className="w-full h-full object-cover rounded-xl shadow-2xl"
                            />
                        ) : (
                            <div className="w-full h-full bg-slate-800 rounded-xl flex items-center justify-center text-white/20">No Image</div>
                        )}
                    </div>
                )}
            </div>

            {/* ================= SINGLE REVEAL BUTTON ================= */}
            <button
                onClick={handleReveal}
                disabled={phase === "reveal" || allDone || remaining === 0}
                className={cn(
                    "fixed bottom-8 right-8 z-50",
                    "px-5 py-2.5 rounded-full",
                    "text-sm font-semibold",
                    "backdrop-blur-md",
                    "border transition-all duration-200",
                    phase === "reveal" || allDone || remaining === 0
                        ? "bg-white/5 border-white/10 text-white/30 cursor-not-allowed"
                        : "bg-white/10 border-white/15 text-white hover:bg-white/20 hover:scale-105 active:scale-95"
                )}
            >
                {allDone
                    ? "✓ All Revealed"
                    : `🎲 Reveal ${currentSection?.type || ""} (${remaining})`
                }
            </button>
        </div>
    );
}
