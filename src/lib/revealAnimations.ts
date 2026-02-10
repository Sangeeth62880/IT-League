import gsap from "gsap";
import { Player } from "@/types";
import { RevealSectionType } from "./revealQueue";

// ============================================================================
// HELPERS & UTILS
// ============================================================================

/**
 * CRITICAL: Forces the card to be visible, centered, and unfiltered.
 * This runs at the end of every animation as a safety net.
 * 
 * IMPORTANT: We use flexbox centering on the parent, so transform should be 'none'.
 */
export function ensureCardVisible(cardElement: HTMLElement) {
    if (!cardElement) return;

    // Clear ALL GSAP inline styles first
    gsap.set(cardElement, { clearProps: "all" });

    // Set clean final state (flexbox handles centering)
    cardElement.style.opacity = '1';
    cardElement.style.transform = 'none';
    cardElement.style.filter = 'none';
    cardElement.style.visibility = 'visible';
    cardElement.style.pointerEvents = 'auto';
}

/**
 * Spawns DOM-based confetti particles for ICONIC animation.
 */
function spawnConfetti(container: HTMLElement, count: number = 30) {
    const colors = ['#a855f7', '#06b6d4', '#8b5cf6', '#f59e0b', '#ec4899', '#ffffff'];

    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        const size = 4 + Math.random() * 6;
        particle.style.cssText = `
            position: absolute; top: 50%; left: 50%;
            width: ${size}px; height: ${size}px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
            pointer-events: none; z-index: 5;
        `;
        container.appendChild(particle);

        const angle = Math.random() * Math.PI * 2;
        const distance = 200 + Math.random() * 300;

        gsap.to(particle, {
            x: Math.cos(angle) * distance,
            y: Math.sin(angle) * distance,
            rotation: Math.random() * 720 - 360,
            opacity: 0,
            scale: 0,
            duration: 1.5 + Math.random() * 1,
            ease: "power2.out",
            onComplete: () => particle.remove()
        });
    }
}

/**
 * Creates golden particle rain for GOLD animation
 */
function spawnGoldenRain(container: HTMLElement, count: number = 20) {
    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        const size = 2 + Math.random() * 2;
        particle.style.cssText = `
            position: absolute; top: -20px;
            left: ${10 + Math.random() * 80}%;
            width: ${size}px; height: ${size}px;
            background: #ffd700;
            border-radius: 50%;
            opacity: ${0.3 + Math.random() * 0.4};
            pointer-events: none; z-index: 1;
        `;
        container.appendChild(particle);

        gsap.to(particle, {
            y: window.innerHeight + 50,
            x: (Math.random() - 0.5) * 100,
            duration: 2 + Math.random() * 2,
            delay: Math.random() * 2,
            ease: "none",
            onComplete: () => particle.remove()
        });
    }
}

function createDiv(styles: string, parent: HTMLElement): HTMLDivElement {
    const el = document.createElement("div");
    el.style.cssText = styles;
    parent.appendChild(el);
    return el;
}

// Store persistent animations for cleanup
let persistentAnimations: gsap.core.Tween[] = [];

/**
 * Kill all persistent animations (call before starting new reveal or on cleanup)
 */
export function killPersistentAnimations() {
    persistentAnimations.forEach(tween => tween.kill());
    persistentAnimations = [];
}

// ============================================================================
// ANIMATION TIMELINES - 3-ACT STRUCTURE
// ============================================================================

export function createRevealTimeline(
    type: RevealSectionType,
    elements: {
        card: HTMLDivElement;
        stage: HTMLDivElement;
        particleContainer: HTMLDivElement;
    },
    player: Player,
    onComplete: () => void
): gsap.core.Timeline {

    const { card, stage, particleContainer } = elements;

    // Kill any persistent animations from previous reveals
    killPersistentAnimations();

    const tl = gsap.timeline({
        onComplete: () => {
            // Clear GSAP inline styles and ensure visibility
            gsap.set(card, { clearProps: "all" });
            ensureCardVisible(card);
            onComplete();
        }
    });

    // Clear previous particles
    particleContainer.innerHTML = '';

    // Initial Hidden State - card starts INVISIBLE for Act 1
    gsap.set(card, { visibility: "hidden", opacity: 0, scale: 0.6, x: 0, y: 0, rotateY: 0, rotateX: 0, rotateZ: 0 });

    switch (type) {
        // ====================================================================
        // ⚪ SILVER: "The Mist Ascent" (~5 seconds)
        // ACT 1: Cool fog atmosphere (1.8s)
        // ACT 2: Rise from mist (1.7s)
        // ACT 3: Settle + ring pulse (1.5s)
        // ====================================================================
        case "SILVER": {
            // === ACT 1: ATMOSPHERE (0s - 1.8s) ===
            tl.to(stage, { backgroundColor: "#0a0d14", duration: 1.0 });

            // Fog layers drift across
            const fog1 = createDiv(`
                position: absolute; top: 60%; left: -30%;
                width: 60%; height: 100px; border-radius: 50%;
                background: rgba(192, 192, 192, 0.04);
                box-shadow: 0 0 80px 40px rgba(192, 192, 192, 0.03);
                pointer-events: none; z-index: 1;
            `, particleContainer);
            const fog2 = createDiv(`
                position: absolute; top: 40%; right: -30%;
                width: 50%; height: 80px; border-radius: 50%;
                background: rgba(192, 192, 192, 0.03);
                box-shadow: 0 0 60px 30px rgba(192, 192, 192, 0.02);
                pointer-events: none; z-index: 1;
            `, particleContainer);

            tl.to(fog1, { left: "70%", duration: 5, ease: "none" }, 0);
            tl.to(fog2, { right: "80%", duration: 6, ease: "none" }, 0);

            // Vertical light beam pulse
            const beam = createDiv(`
                position: absolute; top: 0; left: 50%; transform: translateX(-50%);
                width: 4px; height: 100%; 
                background: linear-gradient(to bottom, rgba(255,255,255,0.15), transparent);
                opacity: 0; pointer-events: none; z-index: 2;
            `, particleContainer);
            tl.to(beam, { opacity: 0.1, duration: 0.4 }, 0.8);
            tl.to(beam, { opacity: 0.05, duration: 0.6 });

            // === ACT 2: THE REVEAL (1.8s - 3.5s) ===
            tl.set(card, { visibility: "visible", y: window.innerHeight * 0.5, opacity: 0, scale: 0.85, rotateX: 15 });

            // Slow rise through mist
            tl.to(card, {
                y: 0, opacity: 1, scale: 1.0, rotateX: 0,
                duration: 1.2, ease: "power2.out"
            });

            // Edge light flash
            const edgeL = createDiv(`
                position: absolute; top: 10%; left: -8px; width: 2px; height: 80%;
                background: white; opacity: 0; pointer-events: none; z-index: 15;
            `, card);
            const edgeR = createDiv(`
                position: absolute; top: 10%; right: -8px; width: 2px; height: 80%;
                background: white; opacity: 0; pointer-events: none; z-index: 15;
            `, card);
            tl.to([edgeL, edgeR], { opacity: 0.4, duration: 0.15 }, "-=0.4");
            tl.to([edgeL, edgeR], { opacity: 0, duration: 0.25 });

            // === ACT 3: SHOWCASE (3.5s - 5.0s) ===
            // Fog fades
            tl.to([fog1, fog2], { opacity: 0, duration: 1.5 }, "-=0.5");

            // Shine sweep
            const silverShine = createDiv(`
                position: absolute; top: 0; left: 0; width: 100%; height: 100%;
                background: linear-gradient(120deg, transparent 30%, rgba(200,220,255,0.3) 50%, transparent 70%);
                transform: translateX(-120%); pointer-events: none; mix-blend-mode: overlay; z-index: 10;
            `, card);
            tl.to(silverShine, { x: "240%", duration: 0.7, ease: "power1.inOut" }, "-=1.0");
            tl.add(() => silverShine.remove());

            // Silver glow
            tl.to(card, {
                boxShadow: "0 0 30px rgba(192, 192, 192, 0.35)",
                duration: 0.5
            }, "-=0.8");

            // Ring pulse
            const ring = createDiv(`
                position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
                width: 100px; height: 100px; border: 2px solid rgba(192, 192, 192, 0.5);
                border-radius: 50%; opacity: 0; pointer-events: none; z-index: 0;
            `, particleContainer);
            tl.fromTo(ring,
                { scale: 0.5, opacity: 0.4 },
                { scale: 3, opacity: 0, duration: 0.8, ease: "power2.out" },
                "-=0.6"
            );

            // Cleanup
            tl.add(() => { edgeL.remove(); edgeR.remove(); });
            break;
        }

        // ====================================================================
        // 🟡 GOLD: "The Divine Descent" (~6.5 seconds)
        // ACT 1: Blackout + particle rain + spotlight (2.5s)
        // ACT 2: Majestic descent with pause (2.3s)
        // ACT 3: God rays + glow + breathing (1.7s)
        // ====================================================================
        case "GOLD": {
            // === ACT 1: ATMOSPHERE (0s - 2.5s) ===
            // Full blackout
            tl.to(stage, { backgroundColor: "#000", duration: 0.3 });

            // Golden particle rain
            tl.add(() => spawnGoldenRain(particleContainer, 20), 0.3);

            // Spotlight cone descends
            const cone = createDiv(`
                position: absolute; top: 0; left: 50%; transform: translateX(-50%) scaleY(0);
                width: 500px; height: 100%;
                background: linear-gradient(to bottom, rgba(255, 215, 0, 0.12), transparent 70%);
                clip-path: polygon(40% 0%, 60% 0%, 80% 100%, 20% 100%);
                transform-origin: top center;
                opacity: 0; pointer-events: none; z-index: 1;
            `, particleContainer);
            tl.to(cone, { opacity: 1, scaleY: 1, duration: 1.2, ease: "power2.out" }, 0.8);

            // Heartbeat glow pulses
            const heartGlow = createDiv(`
                position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
                width: 200px; height: 200px; border-radius: 50%;
                background: radial-gradient(circle, rgba(255, 215, 0, 0.15) 0%, transparent 70%);
                opacity: 0; pointer-events: none; z-index: 0;
            `, particleContainer);
            tl.to(heartGlow, { opacity: 0.06, duration: 0.25 }, 1.5);
            tl.to(heartGlow, { opacity: 0.02, duration: 0.2 });
            tl.to(heartGlow, { opacity: 0.1, duration: 0.25 });
            tl.to(heartGlow, { opacity: 0.04, duration: 0.3 });

            // === ACT 2: THE REVEAL (2.5s - 4.8s) ===
            tl.set(card, {
                visibility: "visible",
                y: -window.innerHeight * 0.6,
                opacity: 0,
                scale: 0.6,
                rotateZ: -8
            });

            // Slow majestic descent
            tl.to(card, {
                y: 0, opacity: 1, scale: 0.95,
                duration: 1.5, ease: "power1.out"
            });

            // Gentle wobble during descent
            tl.to(card, {
                rotateZ: 2, duration: 0.5, yoyo: true, repeat: 2, ease: "sine.inOut"
            }, "<");
            tl.to(card, { rotateZ: 0, duration: 0.2 });

            // Dramatic pause
            tl.to({}, { duration: 0.2 });

            // Golden snap with flash
            const flash = createDiv(`
                position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
                width: 400px; height: 500px; border-radius: 20px;
                background: radial-gradient(circle, rgba(255, 215, 0, 0.4), transparent 70%);
                opacity: 0; pointer-events: none; z-index: 5;
            `, particleContainer);
            tl.to(flash, { opacity: 0.3, duration: 0.1 });
            tl.to(flash, { opacity: 0, duration: 0.3 });
            tl.to(card, { scale: 1.08, duration: 0.3, ease: "back.out(2.0)" }, "<");

            // === ACT 3: SHOWCASE (4.8s - 6.5s) ===
            // Scale settle
            tl.to(card, { scale: 1.0, duration: 0.4, ease: "elastic.out(1, 0.5)" });

            // God rays expand behind card
            const rays: HTMLDivElement[] = [];
            for (let i = 0; i < 6; i++) {
                const ray = createDiv(`
                    position: absolute; top: 50%; left: 50%;
                    width: 4px; height: 450px;
                    background: linear-gradient(to bottom, rgba(255, 215, 0, 0.2), transparent);
                    transform: translate(-50%, -50%) rotate(${i * 60}deg) scaleY(0);
                    transform-origin: center center;
                    opacity: 0; pointer-events: none; z-index: 0;
                `, particleContainer);
                rays.push(ray);
            }
            tl.to(rays, {
                scaleY: 1, opacity: 0.12, duration: 0.8,
                stagger: 0.08, ease: "power2.out"
            }, "-=0.5");
            tl.to(rays, { opacity: 0.05, duration: 0.5 });

            // Slow golden shine
            const goldShine = createDiv(`
                position: absolute; top: 0; left: 0; width: 100%; height: 100%;
                background: linear-gradient(120deg, transparent 20%, rgba(255, 215, 0, 0.3) 50%, transparent 80%);
                transform: translateX(-150%); pointer-events: none; mix-blend-mode: overlay; z-index: 10;
            `, card);
            tl.to(goldShine, { x: "300%", duration: 1.0, ease: "power1.inOut" }, "-=0.6");
            tl.add(() => goldShine.remove());

            // Rich double glow
            tl.to(card, {
                boxShadow: "0 0 40px rgba(255, 215, 0, 0.45), 0 0 80px rgba(255, 215, 0, 0.15)",
                duration: 0.8
            }, "-=0.8");

            // Subtle breathing (persistent)
            tl.add(() => {
                const breatheTween = gsap.to(card, {
                    scale: 1.01, duration: 3, repeat: -1, yoyo: true, ease: "sine.inOut"
                });
                persistentAnimations.push(breatheTween);
            });
            break;
        }

        // ====================================================================
        // 🔷 ICONIC: "The Legendary Arrival" (~8 seconds)
        // ACT 1: Reality fracture (3.0s) - shake, crackles, rift pillars
        // ACT 2: Epic materialization (2.5s) - flash, 360° spin, rings, confetti
        // ACT 3: Legendary showcase (2.5s) - aura, cycling glow, breathing
        // ====================================================================
        case "ICONIC": {
            // === ACT 1: ATMOSPHERE / REALITY FRACTURE (0s - 3.0s) ===
            // Total blackout
            tl.to(stage, { backgroundColor: "#000", duration: 0.3 });

            // Ominous purple pulse
            const ominousPulse = createDiv(`
                position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
                width: 400px; height: 400px; border-radius: 50%;
                background: radial-gradient(circle, rgba(88, 28, 135, 0.12) 0%, transparent 70%);
                opacity: 0; pointer-events: none; z-index: 0;
            `, particleContainer);
            tl.to(ominousPulse, { opacity: 0.04, duration: 0.35 }, 0.3);
            tl.to(ominousPulse, { opacity: 0, duration: 0.35 });
            tl.to(ominousPulse, { opacity: 0.08, duration: 0.4 });
            tl.to(ominousPulse, { opacity: 0, duration: 0.4 });

            // SCREEN SHAKE
            tl.to(stage, {
                x: "random(-5, 5)",
                y: "random(-4, 4)",
                duration: 0.05,
                repeat: 12,
                yoyo: true,
                ease: "none"
            }, 1.0);
            tl.set(stage, { x: 0, y: 0 });

            // Electric crackle lines
            for (let i = 0; i < 4; i++) {
                const crackle = createDiv(`
                    position: absolute;
                    top: ${20 + Math.random() * 60}%;
                    left: ${10 + Math.random() * 80}%;
                    width: ${30 + Math.random() * 50}px;
                    height: 2px;
                    background: #06b6d4;
                    transform: rotate(${Math.random() * 180}deg);
                    opacity: 0; pointer-events: none; z-index: 3;
                `, particleContainer);
                tl.to(crackle, { opacity: 0.7, duration: 0.05 }, 1.3 + i * 0.3);
                tl.to(crackle, { opacity: 0, duration: 0.1 });
            }

            // Vertical rift pillars slide in
            const pillarL = createDiv(`
                position: absolute; top: 0; left: -50px; width: 8px; height: 100%;
                background: linear-gradient(to bottom, #06b6d4, #a855f7);
                opacity: 0; pointer-events: none; z-index: 2;
            `, particleContainer);
            const pillarR = createDiv(`
                position: absolute; top: 0; right: -50px; width: 8px; height: 100%;
                background: linear-gradient(to bottom, #06b6d4, #a855f7);
                opacity: 0; pointer-events: none; z-index: 2;
            `, particleContainer);
            tl.to(pillarL, { opacity: 0.25, left: "15%", duration: 0.8, ease: "power2.inOut" }, 2.0);
            tl.to(pillarR, { opacity: 0.25, right: "15%", duration: 0.8, ease: "power2.inOut" }, 2.0);

            // Deep energy pulse before card
            const energyPulse = createDiv(`
                position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) scale(0.3);
                width: 300px; height: 300px; border-radius: 50%;
                background: radial-gradient(circle, rgba(6, 182, 212, 0.2), rgba(168, 85, 247, 0.1), transparent);
                opacity: 0; pointer-events: none; z-index: 1;
            `, particleContainer);
            tl.to(energyPulse, { scale: 1.5, opacity: 0.15, duration: 0.5, ease: "power2.out" }, 2.5);
            tl.to(energyPulse, { opacity: 0, duration: 0.2 });

            // === ACT 2: THE LEGENDARY REVEAL (3.0s - 5.5s) ===
            // Initial flash
            const whiteFlash = createDiv(`
                position: absolute; inset: 0;
                background: white; opacity: 0;
                pointer-events: none; z-index: 50;
            `, particleContainer);
            tl.to(whiteFlash, { opacity: 0.2, duration: 0.08 }, 3.0);
            tl.to(whiteFlash, { opacity: 0, duration: 0.15 });

            // Card materialization with 360° SPIN
            tl.set(card, { visibility: "visible", scale: 0, opacity: 0, rotateY: 0 });
            tl.to(card, {
                scale: 1.1, opacity: 1,
                rotateY: 360,
                duration: 1.5,
                ease: "expo.out"
            }, 3.0);
            // Clean up rotation to 0 (360 = 0)
            tl.set(card, { rotateY: 0 });

            // Multi-ring cascade
            const ringColors = ['#a855f7', '#06b6d4', '#8b5cf6'];
            ringColors.forEach((color, i) => {
                const ring = createDiv(`
                    position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) scale(0.3);
                    width: 120px; height: 120px;
                    border: 3px solid ${color};
                    border-radius: 50%; opacity: 0;
                    pointer-events: none; z-index: 0;
                `, particleContainer);
                tl.fromTo(ring,
                    { scale: 0.3, opacity: 0.6 },
                    { scale: 3 + i * 1.2, opacity: 0, duration: 1.0, ease: "power2.out" },
                    4.0 + i * 0.2
                );
            });

            // Confetti explosion
            tl.add(() => spawnConfetti(particleContainer, 35), 4.2);

            // Scale snap
            tl.to(card, { scale: 1.0, duration: 0.4, ease: "elastic.out(1, 0.4)" }, "-=0.5");

            // === ACT 3: LEGENDARY SHOWCASE (5.5s - 8.0s) ===
            // Rift pillars recede
            tl.to([pillarL, pillarR], { opacity: 0.08, duration: 1.5 }, 5.5);

            // Gentle wobble showcase
            tl.to(card, {
                rotateY: -15, duration: 0.5, ease: "sine.inOut"
            }, 5.0);
            tl.to(card, {
                rotateY: 15, duration: 0.5, ease: "sine.inOut"
            });
            tl.to(card, {
                rotateY: 0, duration: 0.5, ease: "sine.inOut"
            });

            // Double shine sweep
            const shine1 = createDiv(`
                position: absolute; top: 0; left: 0; width: 100%; height: 100%;
                background: linear-gradient(120deg, transparent 30%, rgba(168, 85, 247, 0.25) 50%, transparent 70%);
                transform: translateX(-150%); pointer-events: none; mix-blend-mode: overlay; z-index: 10;
            `, card);
            const shine2 = createDiv(`
                position: absolute; top: 0; left: 0; width: 100%; height: 100%;
                background: linear-gradient(-60deg, transparent 30%, rgba(6, 182, 212, 0.25) 50%, transparent 70%);
                transform: translateX(150%); pointer-events: none; mix-blend-mode: overlay; z-index: 10;
            `, card);
            tl.to(shine1, { x: "300%", duration: 0.5, ease: "power1.inOut" }, 6.0);
            tl.to(shine2, { x: "-300%", duration: 0.5, ease: "power1.inOut" }, 6.3);
            tl.add(() => { shine1.remove(); shine2.remove(); });

            // Persistent legendary aura
            const aura = createDiv(`
                position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
                width: 350px; height: 450px; border-radius: 30px;
                background: radial-gradient(ellipse, rgba(139, 92, 246, 0.2) 0%, rgba(6, 182, 212, 0.1) 50%, transparent 70%);
                opacity: 0; pointer-events: none; z-index: 0;
            `, particleContainer);
            tl.to(aura, { opacity: 0.3, duration: 0.8 }, 5.5);

            // Persistent animations
            tl.add(() => {
                // Aura breathing
                const auraTween = gsap.to(aura, {
                    scale: 1.15, opacity: 0.2,
                    duration: 2.5, repeat: -1, yoyo: true, ease: "sine.inOut"
                });
                persistentAnimations.push(auraTween);

                // Card breathing
                const breatheTween = gsap.to(card, {
                    scale: 1.02,
                    duration: 3, repeat: -1, yoyo: true, ease: "sine.inOut"
                });
                persistentAnimations.push(breatheTween);

                // Cycling hue glow
                let hue = 260;
                const glowTween = gsap.to({}, {
                    duration: 8, repeat: -1, ease: "none",
                    onUpdate: function () {
                        hue = (hue + 0.5) % 360;
                        card.style.boxShadow = `0 0 40px hsla(${hue}, 80%, 60%, 0.4), 0 0 80px hsla(${(hue + 60) % 360}, 80%, 50%, 0.2)`;
                    }
                });
                persistentAnimations.push(glowTween);
            });
            break;
        }

        // ====================================================================
        // 🧤 GOALKEEPER: "The Save" (~5 seconds)
        // ACT 1: Green atmosphere + goalpost (1.5s)
        // ACT 2: Dynamic dive entry (2.0s)
        // ACT 3: Impact + settle (1.5s)
        // ====================================================================
        case "GK": {
            // === ACT 1: ATMOSPHERE (0s - 1.5s) ===
            tl.to(stage, { backgroundColor: "#0a1a0a", duration: 0.8 });

            // Goalpost frame builds
            const postL = createDiv(`
                position: absolute; bottom: 5%; left: calc(50% - 180px);
                width: 4px; height: 65vh;
                background: rgba(255, 255, 255, 0.15);
                transform-origin: bottom; transform: scaleY(0);
                pointer-events: none; z-index: 0;
            `, particleContainer);
            const postR = createDiv(`
                position: absolute; bottom: 5%; left: calc(50% + 180px);
                width: 4px; height: 65vh;
                background: rgba(255, 255, 255, 0.15);
                transform-origin: bottom; transform: scaleY(0);
                pointer-events: none; z-index: 0;
            `, particleContainer);
            const crossbar = createDiv(`
                position: absolute; bottom: calc(5% + 65vh); left: calc(50% - 180px);
                width: 364px; height: 4px;
                background: rgba(255, 255, 255, 0.15);
                transform-origin: left; transform: scaleX(0);
                pointer-events: none; z-index: 0;
            `, particleContainer);

            tl.to([postL, postR], { scaleY: 1, duration: 0.6, ease: "power2.out" });
            tl.to(crossbar, { scaleX: 1, duration: 0.4 }, "-=0.2");

            // Soft green glow pulse
            const greenGlow = createDiv(`
                position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
                width: 300px; height: 300px; border-radius: 50%;
                background: radial-gradient(circle, rgba(34, 197, 94, 0.1) 0%, transparent 70%);
                opacity: 0; pointer-events: none; z-index: 0;
            `, particleContainer);
            tl.to(greenGlow, { opacity: 0.06, duration: 0.3 }, "-=0.3");
            tl.to(greenGlow, { opacity: 0, duration: 0.4 });

            // === ACT 2: THE REVEAL / THE DIVE (1.5s - 3.5s) ===
            tl.set(card, {
                visibility: "visible",
                x: window.innerWidth * 0.7,
                rotateZ: 20,
                opacity: 0,
                scale: 0.75
            });

            // Dynamic dive sweep
            tl.to(card, {
                x: 0,
                rotateZ: -5, // Overshoot
                opacity: 1,
                scale: 1.05,
                duration: 1.0,
                ease: "power3.out"
            });

            // Correct rotation
            tl.to(card, { rotateZ: 0, duration: 0.3, ease: "power1.out" });

            // === ACT 3: SHOWCASE (3.5s - 5.0s) ===
            // Impact flash
            const impactFlash = createDiv(`
                position: absolute; inset: 0;
                background: white; opacity: 0;
                pointer-events: none; z-index: 40;
            `, particleContainer);
            tl.to(impactFlash, { opacity: 0.12, duration: 0.08 }, "-=0.5");
            tl.to(impactFlash, { opacity: 0, duration: 0.25 });

            // Elastic catch bounce
            tl.to(card, {
                scale: 0.98, duration: 0.15, yoyo: true, repeat: 1, ease: "power1.out"
            });
            tl.to(card, { scale: 1.0, duration: 0.3, ease: "elastic.out(1, 0.5)" });

            // Green shine sweep
            const greenShine = createDiv(`
                position: absolute; top: 0; left: 0; width: 100%; height: 100%;
                background: linear-gradient(120deg, transparent 30%, rgba(34, 197, 94, 0.25) 50%, transparent 70%);
                transform: translateX(-120%); pointer-events: none; mix-blend-mode: overlay; z-index: 10;
            `, card);
            tl.to(greenShine, { x: "240%", duration: 0.7, ease: "power1.inOut" }, "-=0.4");
            tl.add(() => greenShine.remove());

            // Green glow
            tl.to(card, {
                boxShadow: "0 0 30px rgba(34, 197, 94, 0.35)",
                duration: 0.5
            }, "-=0.5");

            // Goalpost settles at low opacity
            tl.to([postL, postR, crossbar], { opacity: 0.6, duration: 0.3 }, "-=0.3");
            break;
        }

        default:
            gsap.set(card, { opacity: 1, visibility: "visible" });
            break;
    }

    return tl;
}
