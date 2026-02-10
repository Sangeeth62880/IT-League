"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
    Home,
    Users,
    Gavel,
    Shield,
    Settings,
    Menu,
    X,
    Volume2,
    VolumeX,
} from "lucide-react";
import { useSound } from "@/lib/useSound";

interface NavLink {
    href: string;
    label: string;
    icon: React.ElementType;
}

const navLinks: NavLink[] = [
    { href: "/", label: "Home", icon: Home },
    { href: "/gallery", label: "Players", icon: Users },
    { href: "/showcase", label: "Showcase", icon: Gavel },
    { href: "/teams", label: "Teams", icon: Shield },
    { href: "/admin/players", label: "Admin", icon: Settings },
];

export function Navbar() {
    const pathname = usePathname();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const { isMuted, toggleMute } = useSound();

    // Handle scroll effect
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Close mobile menu on route change
    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [pathname]);

    // Prevent body scroll when mobile menu is open
    useEffect(() => {
        if (isMobileMenuOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [isMobileMenuOpen]);

    return (
        <>
            {/* Main Navbar */}
            <nav
                className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
                style={{
                    height: "70px",
                    background: isScrolled
                        ? "rgba(10, 14, 26, 0.9)"
                        : "rgba(10, 14, 26, 0.7)",
                    backdropFilter: "blur(12px)",
                    borderBottom: `1px solid ${isScrolled ? "rgba(212, 175, 55, 0.4)" : "rgba(212, 175, 55, 0.15)"
                        }`,
                }}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between">
                    {/* Logo */}
                    <Link href="/" className="flex items-center">
                        <span
                            className="text-2xl font-bold uppercase tracking-wide"
                            style={{
                                fontFamily: "var(--font-teko)",
                                background: "linear-gradient(135deg, #ffd700, #d4af37)",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                                backgroundClip: "text",
                            }}
                        >
                            IT SUPER LEAGUE
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-6">
                        {navLinks.map((link) => {
                            const isActive = pathname === link.href;
                            const Icon = link.icon;

                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className="relative group flex items-center gap-1.5 py-2"
                                >
                                    <Icon
                                        size={16}
                                        className={`transition-colors duration-200 ${isActive ? "text-white" : "text-text-secondary group-hover:text-white"
                                            }`}
                                    />
                                    <span
                                        className={`text-sm font-medium uppercase tracking-wider transition-colors duration-200 ${isActive ? "text-white" : "text-text-secondary group-hover:text-white"
                                            }`}
                                        style={{ fontFamily: "var(--font-inter)", letterSpacing: "1px" }}
                                    >
                                        {link.label}
                                    </span>

                                    {/* Active underline */}
                                    <motion.div
                                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold"
                                        initial={{ scaleX: 0 }}
                                        animate={{ scaleX: isActive ? 1 : 0 }}
                                        transition={{ duration: 0.3, ease: "easeInOut" }}
                                        style={{ originX: 0.5 }}
                                    />
                                </Link>
                            );
                        })}

                        {/* Sound Toggle */}
                        <button
                            onClick={toggleMute}
                            className="ml-4 w-9 h-9 rounded-full border border-gold/50 flex items-center justify-center transition-all duration-200 hover:bg-gold/10 hover:border-gold"
                            aria-label={isMuted ? "Unmute" : "Mute"}
                        >
                            {isMuted ? (
                                <VolumeX size={16} className="text-gold" />
                            ) : (
                                <Volume2 size={16} className="text-gold" />
                            )}
                        </button>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMobileMenuOpen(true)}
                        className="md:hidden w-10 h-10 flex items-center justify-center text-white"
                        aria-label="Open menu"
                    >
                        <Menu size={24} />
                    </button>
                </div>
            </nav>

            {/* Mobile Menu Drawer */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <>
                        {/* Overlay */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/50 z-50 md:hidden"
                            onClick={() => setIsMobileMenuOpen(false)}
                        />

                        {/* Drawer */}
                        <motion.div
                            initial={{ x: 300 }}
                            animate={{ x: 0 }}
                            exit={{ x: 300 }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                            className="fixed top-0 right-0 bottom-0 w-[300px] z-50 md:hidden"
                            style={{
                                background: "rgba(10, 14, 26, 0.95)",
                                backdropFilter: "blur(12px)",
                                borderLeft: "1px solid rgba(212, 175, 55, 0.2)",
                            }}
                        >
                            {/* Close Button */}
                            <div className="flex justify-end p-4">
                                <button
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="w-10 h-10 flex items-center justify-center text-white hover:text-gold transition-colors"
                                    aria-label="Close menu"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            {/* Mobile Nav Links */}
                            <div className="flex flex-col px-4">
                                {navLinks.map((link, index) => {
                                    const isActive = pathname === link.href;
                                    const Icon = link.icon;

                                    return (
                                        <motion.div
                                            key={link.href}
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                        >
                                            <Link
                                                href={link.href}
                                                className={`flex items-center gap-3 h-[50px] px-4 rounded-lg transition-colors ${isActive
                                                    ? "bg-gold/10 text-white"
                                                    : "text-text-secondary hover:text-white hover:bg-white/5"
                                                    }`}
                                                onClick={() => setIsMobileMenuOpen(false)}
                                            >
                                                <Icon size={18} />
                                                <span
                                                    className="text-sm font-medium uppercase tracking-wider"
                                                    style={{ fontFamily: "var(--font-inter)" }}
                                                >
                                                    {link.label}
                                                </span>
                                                {isActive && (
                                                    <div className="ml-auto w-1 h-4 bg-gold rounded-full" />
                                                )}
                                            </Link>
                                        </motion.div>
                                    );
                                })}

                                {/* Sound Toggle in Drawer */}
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: navLinks.length * 0.05 }}
                                    className="mt-4 pt-4 border-t border-gray-800"
                                >
                                    <button
                                        onClick={toggleMute}
                                        className="flex items-center gap-3 h-[50px] px-4 rounded-lg text-text-secondary hover:text-white hover:bg-white/5 transition-colors w-full"
                                    >
                                        {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                                        <span
                                            className="text-sm font-medium uppercase tracking-wider"
                                            style={{ fontFamily: "var(--font-inter)" }}
                                        >
                                            {isMuted ? "Unmuted" : "Sound On"}
                                        </span>
                                    </button>
                                </motion.div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Spacer for fixed navbar */}
            <div className="h-[70px] md:h-[70px]" />
        </>
    );
}

export default Navbar;
