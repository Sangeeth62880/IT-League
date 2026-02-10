"use client";

import React from "react";
import { motion } from "framer-motion";

interface BudgetBarProps {
    budgetRemaining: number;
    budgetTotal: number;
}

export function BudgetBar({ budgetRemaining, budgetTotal }: BudgetBarProps) {
    const percentage = budgetTotal > 0 ? (budgetRemaining / budgetTotal) * 100 : 0;

    // Color based on percentage
    const getColor = () => {
        if (percentage > 50) return "#22c55e"; // Green
        if (percentage >= 20) return "#eab308"; // Yellow
        return "#ef4444"; // Red
    };

    const formatCurrency = (amount: number) => {
        if (amount >= 100000) {
            return `₹${(amount / 1000).toFixed(0)}K`;
        }
        return `₹${amount.toLocaleString()}`;
    };

    return (
        <div className="w-full">
            {/* Bar */}
            <div
                className="w-full h-2 rounded"
                style={{ background: "rgba(255, 255, 255, 0.1)" }}
            >
                <motion.div
                    className="h-full rounded"
                    style={{ background: getColor() }}
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ type: "spring", stiffness: 100, damping: 20 }}
                />
            </div>

            {/* Labels */}
            <div className="flex justify-between mt-1">
                <span className="text-xs text-text-secondary">
                    {formatCurrency(budgetRemaining)} left
                </span>
                <span className="text-xs text-text-secondary">
                    {formatCurrency(budgetTotal)} total
                </span>
            </div>
        </div>
    );
}

export default BudgetBar;
