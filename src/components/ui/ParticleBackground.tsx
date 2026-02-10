"use client";

import React, { useRef, useEffect, useCallback } from "react";

interface Particle {
    x: number;
    y: number;
    radius: number;
    opacity: number;
    speedX: number;
    speedY: number;
    color: string;
}

interface ParticleBackgroundProps {
    density?: number;
    colors?: string[];
    className?: string;
}

export function ParticleBackground({
    density = 60,
    colors = ["#d4af37", "#ffffff"],
    className = "",
}: ParticleBackgroundProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const particlesRef = useRef<Particle[]>([]);
    const animationFrameRef = useRef<number>(0);

    // Create a single particle
    const createParticle = useCallback(
        (canvasWidth: number, canvasHeight: number, resetY?: boolean): Particle => {
            // 70% gold, 30% white
            const colorIndex = Math.random() < 0.7 ? 0 : 1;

            return {
                x: Math.random() * canvasWidth,
                y: resetY ? canvasHeight + Math.random() * 20 : Math.random() * canvasHeight,
                radius: 1 + Math.random() * 2, // 1-3px
                opacity: 0.2 + Math.random() * 0.4, // 0.2-0.6
                speedX: -0.15 + Math.random() * 0.3, // -0.15 to 0.15
                speedY: -(0.2 + Math.random() * 0.6), // -0.2 to -0.8 (always upward)
                color: colors[colorIndex] || colors[0],
            };
        },
        [colors]
    );

    // Initialize particles
    const initParticles = useCallback(
        (canvasWidth: number, canvasHeight: number) => {
            particlesRef.current = [];
            for (let i = 0; i < density; i++) {
                particlesRef.current.push(createParticle(canvasWidth, canvasHeight));
            }
        },
        [density, createParticle]
    );



    // Handle resize
    const handleResize = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        // Reinitialize particles on resize
        initParticles(canvas.width, canvas.height);
    }, [initParticles]);

    // Setup canvas and animation
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        // Set initial size
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        // Initialize particles
        initParticles(canvas.width, canvas.height);

        // Animation loop
        const animate = () => {
            if (!canvas) return;
            const ctx = canvas.getContext("2d");
            if (!ctx) return;

            // Clear canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Update and draw particles
            particlesRef.current.forEach((particle, index) => {
                // Move particle
                particle.x += particle.speedX;
                particle.y += particle.speedY;

                // Reset particle if it goes above the top
                if (particle.y < -10) {
                    particlesRef.current[index] = createParticle(canvas.width, canvas.height, true);
                    return;
                }

                // Wrap horizontally
                if (particle.x < -10) particle.x = canvas.width + 10;
                if (particle.x > canvas.width + 10) particle.x = -10;

                // Draw glow (larger, more transparent circle behind)
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.radius * 3, 0, Math.PI * 2);
                ctx.fillStyle =
                    particle.color === "#d4af37"
                        ? `rgba(212, 175, 55, ${particle.opacity * 0.15})`
                        : `rgba(255, 255, 255, ${particle.opacity * 0.15})`;
                ctx.fill();

                // Draw main particle
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
                ctx.fillStyle =
                    particle.color === "#d4af37"
                        ? `rgba(212, 175, 55, ${particle.opacity})`
                        : `rgba(255, 255, 255, ${particle.opacity})`;
                ctx.fill();
            });

            animationFrameRef.current = requestAnimationFrame(animate);
        };

        // Start animation
        animate();

        // Add resize listener
        window.addEventListener("resize", handleResize);

        // Cleanup
        return () => {
            window.removeEventListener("resize", handleResize);
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [initParticles, handleResize, createParticle]);

    return (
        <canvas
            ref={canvasRef}
            className={`fixed inset-0 z-0 pointer-events-none ${className}`}
            style={{ willChange: "auto" }}
        />
    );
}

export default ParticleBackground;
