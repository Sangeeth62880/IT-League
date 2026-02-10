"use client";

import React from "react";
import Link from "next/link";
import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description: string;
    actionLabel?: string;
    actionHref?: string;
    onAction?: () => void;
}

export function EmptyState({
    icon: Icon,
    title,
    description,
    actionLabel,
    actionHref,
    onAction,
}: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <Icon size={48} className="text-gold mb-4" />
            <h3
                className="text-lg text-white font-medium mb-2"
                style={{ fontFamily: "var(--font-inter)" }}
            >
                {title}
            </h3>
            <p className="text-sm text-text-secondary mb-6 max-w-md">{description}</p>
            {actionLabel && actionHref && (
                <Link
                    href={actionHref}
                    className="px-5 py-2.5 rounded-lg font-medium transition-colors active:scale-95"
                    style={{
                        background: "linear-gradient(135deg, #ffd700, #d4af37)",
                        color: "#0a0e1a",
                    }}
                >
                    {actionLabel}
                </Link>
            )}
            {actionLabel && onAction && !actionHref && (
                <button
                    onClick={onAction}
                    className="px-5 py-2.5 rounded-lg font-medium transition-colors active:scale-95"
                    style={{
                        background: "linear-gradient(135deg, #ffd700, #d4af37)",
                        color: "#0a0e1a",
                    }}
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
}

export default EmptyState;
