"use client";

import React from "react";
import { AlertCircle } from "lucide-react";

interface ErrorStateProps {
    message?: string;
    description?: string;
    onRetry?: () => void;
    actionLabel?: string;
}

export function ErrorState({
    message = "Something went wrong",
    description = "An error occurred while loading the content.",
    onRetry,
    actionLabel = "Try Again",
}: ErrorStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <AlertCircle size={48} className="text-red-500 mb-4" />
            <h3
                className="text-lg text-white font-medium mb-2"
                style={{ fontFamily: "var(--font-inter)" }}
            >
                {message}
            </h3>
            <p className="text-sm text-text-secondary mb-6 max-w-md">{description}</p>
            {onRetry && (
                <button
                    onClick={onRetry}
                    className="px-5 py-2.5 rounded-lg font-medium border border-gold text-gold hover:bg-gold/10 transition-colors active:scale-95"
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
}

export default ErrorState;
