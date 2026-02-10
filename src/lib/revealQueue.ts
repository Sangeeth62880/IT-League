import { Player } from "@/types";

export type CardType = 'SILVER' | 'GOLD' | 'ICONIC';
export type Position = 'GK' | 'DEF' | 'MID' | 'FWD';
export type RevealSectionType = 'SILVER' | 'GOLD' | 'ICONIC' | 'GK';

export const SECTION_ORDER: RevealSectionType[] = ['ICONIC', 'GOLD', 'SILVER', 'GK'];

export interface RevealSection {
    type: RevealSectionType;
    startIndex: number;
    count: number;
}

export interface RevealQueueResult {
    queue: Player[];
    sections: RevealSection[];
}

function fisherYatesShuffle<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

/**
 * Builds a reveal queue where players are sorted by strict section order:
 * 1. SILVER (Outfield)
 * 2. GOLD (Outfield)
 * 3. ICONIC (Outfield)
 * 4. GK (All Goalkeepers)
 * 
 * Within each section, players are randomized using Fisher-Yates shuffle.
 */
export function buildRevealQueue(players: Player[]): RevealQueueResult {
    const goalkeepers = players.filter(p => p.position === 'GK');
    const outfield = players.filter(p => p.position !== 'GK');

    const queue: Player[] = [];
    const sections: RevealSection[] = [];

    // Outfield players grouped by card type
    for (const tier of SECTION_ORDER.filter(t => t !== 'GK') as CardType[]) {
        const tierPlayers = fisherYatesShuffle(outfield.filter(p => p.cardType === tier));

        if (tierPlayers.length > 0) {
            sections.push({ type: tier, startIndex: queue.length, count: tierPlayers.length });
            queue.push(...tierPlayers);
        }
    }

    // Goalkeepers as final section
    if (goalkeepers.length > 0) {
        const shuffledGKs = fisherYatesShuffle(goalkeepers);
        sections.push({ type: 'GK', startIndex: queue.length, count: shuffledGKs.length });
        queue.push(...shuffledGKs);
    }

    return { queue, sections };
}

/**
 * Determines which animation to play for a given player.
 * GKs always get 'GK' animation. Others get their cardType animation.
 */
export function getRevealAnimationType(player: Player): RevealSectionType {
    if (player.position === 'GK') return 'GK';
    return (player.cardType as RevealSectionType) || 'SILVER';
}

// ============================================================================
// RANDOM REVEAL HELPERS
// ============================================================================

/**
 * Get unrevealed players in a specific section.
 */
export function getUnrevealedInSection(
    queue: Player[],
    section: RevealSection,
    revealedIds: Set<string>
): Player[] {
    const sectionPlayers = queue.slice(section.startIndex, section.startIndex + section.count);
    return sectionPlayers.filter(p => !revealedIds.has(String(p.id)));
}

/**
 * Get a random unrevealed player from a section.
 * Returns null if all players in section are revealed.
 */
export function getRandomUnrevealedInSection(
    queue: Player[],
    section: RevealSection,
    revealedIds: Set<string>
): Player | null {
    const unrevealed = getUnrevealedInSection(queue, section, revealedIds);
    if (unrevealed.length === 0) return null;

    const randomIndex = Math.floor(Math.random() * unrevealed.length);
    return unrevealed[randomIndex];
}

/**
 * Get the next unrevealed player in queue order for a section.
 * Returns null if all players in section are revealed.
 */
export function getNextUnrevealedInSection(
    queue: Player[],
    section: RevealSection,
    revealedIds: Set<string>
): Player | null {
    const sectionPlayers = queue.slice(section.startIndex, section.startIndex + section.count);
    return sectionPlayers.find(p => !revealedIds.has(String(p.id))) || null;
}

/**
 * Find the current active section (first section with unrevealed players).
 */
export function findActiveSection(
    sections: RevealSection[],
    queue: Player[],
    revealedIds: Set<string>
): RevealSection | null {
    for (const section of sections) {
        const unrevealed = getUnrevealedInSection(queue, section, revealedIds);
        if (unrevealed.length > 0) {
            return section;
        }
    }
    return null;
}
