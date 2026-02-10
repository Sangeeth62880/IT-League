// Utility to combine class names (simplified version without clsx dependency)
export function cn(...inputs: (string | undefined | null | false)[]) {
    return inputs.filter(Boolean).join(" ");
}

// Format currency
export function formatCurrency(amount: number): string {
    return `₹${amount.toLocaleString("en-IN")}`;
}

// Get stat color based on value
export function getStatColor(value: number): string {
    if (value >= 80) return "var(--success-green)";
    if (value >= 60) return "var(--fifa-gold)";
    return "var(--danger-red)";
}

// Get stat color class
export function getStatColorClass(value: number): string {
    if (value >= 80) return "bg-success-green";
    if (value >= 60) return "bg-fifa-gold";
    return "bg-danger-red";
}

// Position labels
export const positionLabels: Record<string, string> = {
    GK: "Goalkeeper",
    DEF: "Defender",
    MID: "Midfielder",
    FWD: "Forward",
};

// Card type glow colors
export const cardTypeGlowColors: Record<string, string> = {
    GOLD: "rgba(212, 175, 55, 0.4)",
    SILVER: "rgba(192, 192, 192, 0.4)",
    BRONZE: "rgba(205, 127, 50, 0.4)",
    ICONIC: "rgba(0, 229, 255, 0.4)",
};

// Delay utility for animations
export function delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

// Random between range
export function randomBetween(min: number, max: number): number {
    return Math.random() * (max - min) + min;
}
