// Player positions
export type Position = "GK" | "DEF" | "MID" | "FWD";

// Card types (rarity)
export type CardType = "GOLD" | "SILVER" | "BRONZE" | "ICONIC";

// Player auction status
export type PlayerStatus = "UPCOMING" | "SOLD" | "UNSOLD";

// Player interface (updated for image-based cards)
export interface Player {
    id: number;
    name: string;
    cardImageUrl: string | null; // ⭐ Pre-made FIFA card image
    photoUrl: string;            // Legacy/fallback
    position: Position;
    overallRating: number;
    cardType: CardType;
    basePrice: number;
    soldPrice: number | null;
    status: PlayerStatus;
    teamId: number | null;
    revealOrder: number;
    isShowcased: boolean;
    createdAt: Date;
    team?: Team;
    // Optional stats (for filtering only - visual stats baked into card image)
    pace?: number;
    shooting?: number;
    passing?: number;
    dribbling?: number;
    defending?: number;
    physical?: number;
}

// Team interface
export interface Team {
    id: number;
    name: string;
    logoUrl: string;
    primaryColor: string;
    secondaryColor: string;
    captainId: number | null;
    budgetRemaining: number;
    budgetTotal: number;
    createdAt: Date;
    players?: Player[];
    captain?: Player;
}

// Transaction interface
export interface Transaction {
    id: number;
    playerId: number;
    teamId: number;
    soldPrice: number;
    timestamp: Date;
    player?: Player;
    team?: Team;
}

// Card size options
export type CardSize = "sm" | "md" | "lg" | "xl";

// Card dimensions map
export const CARD_DIMENSIONS: Record<CardSize, { width: number; height: number }> = {
    sm: { width: 180, height: 260 },
    md: { width: 240, height: 340 },
    lg: { width: 360, height: 500 },
    xl: { width: 500, height: 700 },
};

// Status overlay type for cards
export type StatusOverlay = "available" | "sold" | "unsold";

// FIFA Card props (updated for image-based)
export interface FifaCardProps {
    player: Player;
    size?: CardSize;
    statusOverlay?: StatusOverlay;
    teamInfo?: Team;
    interactive?: boolean;
    onClick?: () => void;
    className?: string;
}

