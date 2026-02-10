import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

interface TierAnnouncementProps {
    tier: string;
    onComplete: () => void;
}

export function TierAnnouncement({ tier, onComplete }: TierAnnouncementProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const textRef = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        const tl = gsap.timeline({
            onComplete: onComplete
        });

        // initial state
        gsap.set(containerRef.current, { opacity: 1 });
        gsap.set(textRef.current, { scale: 0.5, opacity: 0 });

        // Animation Sequence
        tl.to(textRef.current, {
            scale: 1.5,
            opacity: 1,
            duration: 0.8,
            ease: "elastic.out(1, 0.5)"
        })
            .to(textRef.current, {
                scale: 2,
                opacity: 0,
                duration: 0.4,
                ease: "power2.in",
                delay: 0.5
            })
            .to(containerRef.current, {
                opacity: 0,
                duration: 0.3
            });

        return () => {
            tl.kill();
        };
    }, [tier, onComplete]);

    const getTierColor = (t: string) => {
        switch (t) {
            case "GOLD": return "text-yellow-400";
            case "SILVER": return "text-gray-300";
            case "ICONIC": return "text-cyan-400";
            default: return "text-white";
        }
    };

    return (
        <div
            ref={containerRef}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm pointer-events-none"
        >
            <h1
                ref={textRef}
                className={cn(
                    "text-6xl md:text-9xl font-teko font-bold uppercase tracking-widest drop-shadow-[0_0_30px_rgba(255,255,255,0.3)]",
                    getTierColor(tier)
                )}
            >
                {tier} TIER
            </h1>
        </div>
    );
}
