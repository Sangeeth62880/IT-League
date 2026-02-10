"use client";

import React from "react";
import { Dice6 } from "lucide-react";
import { cn } from "@/lib/utils";
import { RevealSectionType } from "@/lib/revealQueue";

interface RandomRevealButtonProps {
    sectionType: RevealSectionType;
    remainingCount: number;
    isDisabled: boolean;
    onClick: () => void;
}

const sectionColors: Record<RevealSectionType, { bg: string; text: string; border: string }> = {
    SILVER: { bg: "bg-gray-400/20", text: "text-gray-300", border: "border-gray-400/30" },
    GOLD: { bg: "bg-yellow-500/20", text: "text-yellow-400", border: "border-yellow-500/30" },
    ICONIC: { bg: "bg-purple-500/20", text: "text-purple-400", border: "border-purple-500/30" },
    GK: { bg: "bg-green-500/20", text: "text-green-400", border: "border-green-500/30" },
};

export function RandomRevealButton({
    sectionType,
    remainingCount,
    isDisabled,
    onClick,
}: RandomRevealButtonProps) {
    const colors = sectionColors[sectionType];

    return (
        <button
            onClick={onClick}
            disabled={isDisabled}
            className={cn(
                "flex-1 py-2 px-3 rounded border flex items-center justify-center gap-2 transition-all",
                "text-xs uppercase font-medium tracking-wide",
                isDisabled
                    ? "opacity-40 cursor-not-allowed bg-white/5 border-white/10 text-white/40"
                    : cn(
                        colors.bg,
                        colors.text,
                        colors.border,
                        "hover:brightness-125 active:scale-[0.98]"
                    )
            )}
        >
            <Dice6 size={14} />
            <span>Random</span>
            {remainingCount > 0 && (
                <span className="opacity-70">({remainingCount})</span>
            )}
        </button>
    );
}
