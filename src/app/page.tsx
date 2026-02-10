"use client";

import React, { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Users, Shield, Trophy, LayoutDashboard, Sparkles, Gavel, ArrowRight } from "lucide-react";

import ParticleBackground from "@/components/ui/ParticleBackground";
import { FifaCard } from "@/components/cards/FifaCard";
import type { Player, Team } from "@/types";

// Register GSAP plugin
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function LandingPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [stats, setStats] = useState({ playerCount: 0, teamCount: 0 });
  const [mounted, setMounted] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const lightSweepRef = useRef<HTMLDivElement>(null);

  // Scroll progress for parallax effect
  const { scrollY } = useScroll();
  const yHero = useTransform(scrollY, [0, 1000], [0, 400]);
  const yText = useTransform(scrollY, [0, 500], [0, 150]);
  // Scroll opacity transform
  const scrollIndicatorOpacity = useTransform(scrollY, [0, 100], [1, 0]);

  useEffect(() => {
    setMounted(true);

    // Fetch initial data
    const fetchData = async () => {
      // 1. Fetch top players for the fan cards
      try {
        const pRes = await fetch("/api/players");
        if (pRes.ok) {
          const pData = await pRes.json();
          // Just take the top 3 highest rated players for the hero fan
          const sorted = pData.sort((a: Player, b: Player) => b.overallRating - a.overallRating).slice(0, 3);
          setPlayers(sorted);

          // Stats
          setStats({
            playerCount: pData.length,
            teamCount: 0 // Will fetch teams next
          });
        }

        // 2. Fetch teams for stats
        const tRes = await fetch("/api/teams");
        if (tRes.ok) {
          const tData = await tRes.json();
          setStats(prev => ({ ...prev, teamCount: tData.length }));
        }
      } catch (err) {
        console.error("Failed to fetch landing data", err);
      }
    };

    fetchData();
  }, []);

  // GSAP Entrance Animation
  useEffect(() => {
    if (!mounted || players.length === 0) return;

    const tl = gsap.timeline({ delay: 0.3 });

    // 1. Decorative line expand
    tl.to(".hero-line", { width: 120, duration: 0.6, ease: "power2.out" })
      .to(".hero-diamond", { opacity: 1, duration: 0.4 }, "-=0.2");

    // 2. Pre-title reveal
    tl.to(".pre-title", { y: 0, opacity: 1, duration: 0.5 });

    // 3. Main Title Words Stagger
    const words = document.querySelectorAll(".title-word");
    tl.to(words, {
      y: 0,
      opacity: 1,
      rotateX: 0,
      stagger: 0.15,
      duration: 1.2,
      ease: "back.out(1.7)"
    });

    // 4. Glow Pulse
    tl.to(".title-glow", { opacity: 0.7, duration: 0.4 })
      .to(".title-glow", { opacity: 0.4, duration: 0.4 });

    // 5. Divider Accent
    tl.to(".divider-left", { width: 80, duration: 0.6 }, "-=0.2")
      .to(".divider-right", { width: 80, duration: 0.6 }, "<")
      .to(".divider-icon", { opacity: 1, scale: 1, duration: 0.4 }, "-=0.4");

    // 6. Tagline
    tl.to(".tagline", { y: 0, opacity: 1, duration: 0.6 }, "-=0.2");

    // 7. Card Fan Entrance (handled by Framer Motion mostly, but we trigger opacity here to be safe)
    // We'll let framer handle the physics spring, just ensuring visibility

    // 8. Buttons
    tl.to(".hero-btn", { y: 0, opacity: 1, stagger: 0.1, duration: 0.5 }, "-=0.2");

    // 9. Light Sweep Animation (Continuous)
    if (lightSweepRef.current) {
      gsap.to(lightSweepRef.current, {
        x: "100%",
        duration: 4,
        ease: "none",
        repeat: -1,
        repeatDelay: 3
      });
    }

  }, [mounted, players]);

  if (!mounted) return null;

  return (
    <main className="min-h-screen bg-[#050810] text-white overflow-x-hidden">

      {/* --- SECTION 1: HERO --- */}
      <section
        ref={heroRef}
        className="relative h-screen w-full flex flex-col items-center justify-center overflow-hidden"
      >
        {/* 1. Background Stack */}
        <div className="absolute inset-0 z-0 bg-hero-gradient pointer-events-none" />

        {/* Stadium Lights */}
        <div className="absolute inset-0 z-0 opacity-40 mix-blend-screen pointer-events-none"
          style={{
            background: `
                             radial-gradient(circle at 20% 20%, rgba(212, 175, 55, 0.1) 0%, transparent 40%),
                             radial-gradient(circle at 80% 20%, rgba(212, 175, 55, 0.1) 0%, transparent 40%)
                         `
          }}
        />

        {/* Light Sweep */}
        <div
          ref={lightSweepRef}
          className="absolute inset-0 z-0 pointer-events-none w-full h-full"
          style={{
            background: "linear-gradient(105deg, transparent 40%, rgba(212, 175, 55, 0.04) 45%, rgba(212, 175, 55, 0.07) 50%, rgba(212, 175, 55, 0.04) 55%, transparent 60%)",
            transform: "translateX(-100%)"
          }}
        />

        {/* Horizontal Grid Lines */}
        <div className="absolute inset-0 z-0 pointer-events-none opacity-20 bg-grid-lines animate-grid-drift" />

        {/* Particles */}
        <ParticleBackground density={80} colors={["#d4af37", "#ffffff", "#00e5ff"]} />

        {/* Vignette */}
        <div className="absolute inset-0 z-10 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(5,8,16,0.6)_100%)]" />

        {/* Content Container */}
        <motion.div
          className="relative z-20 flex flex-col items-center text-center px-4 w-full max-w-5xl"
          style={{ y: yText }}
        >
          {/* Element 1: Decorative Top Line */}
          <div className="relative mb-6 h-4 flex items-center justify-center">
            <div className="hero-line w-0 h-[1px] bg-gradient-to-r from-transparent via-[#d4af37] to-transparent" />
            <div className="hero-diamond absolute w-2 h-2 bg-gold rotate-45 opacity-0" />
          </div>

          {/* Element 2: Pre-title */}
          <div className="overflow-hidden mb-2">
            <p className="pre-title opacity-0 translate-y-5 text-sm md:text-base font-inter tracking-[0.4em] text-gray-400 uppercase">
              Welcome to the
            </p>
          </div>

          {/* Element 3: Main Title */}
          <div
            ref={titleRef as any}
            className="relative mb-6 perspective-800"
          >
            <h1 className="flex flex-wrapjustify-center gap-3 md:gap-6 font-oswald font-bold text-5xl md:text-8xl lg:text-9xl leading-[0.9] tracking-tight uppercase">
              <span className="title-word inline-block opacity-0 translate-y-16 -rotate-x-12 title-gradient">IT</span>
              <span className="title-word inline-block opacity-0 translate-y-16 -rotate-x-12 title-gradient">SUPER</span>
              <span className="title-word inline-block opacity-0 translate-y-16 -rotate-x-12 title-gradient">LEAGUE</span>
            </h1>
            {/* Glow Layer */}
            <h1 className="title-glow absolute inset-0 flex flex-wrap justify-center gap-3 md:gap-6 font-oswald font-bold text-5xl md:text-8xl lg:text-9xl leading-[0.9] tracking-tight uppercase blur-xl opacity-0 text-gold pointer-events-none select-none">
              <span>IT</span>
              <span>SUPER</span>
              <span>LEAGUE</span>
            </h1>
          </div>

          {/* Element 4: Decorative Divider */}
          <div className="flex items-center justify-center gap-4 mb-6 md:mb-8 h-8">
            <div className="divider-left w-0 h-[2px] bg-gradient-to-l from-gold to-transparent" />
            <div className="divider-icon opacity-0 scale-0 text-gold">
              <Sparkles size={16} fill="#d4af37" />
            </div>
            <div className="divider-right w-0 h-[2px] bg-gradient-to-r from-gold to-transparent" />
          </div>

          {/* Element 5: Tagline */}
          <p className="tagline opacity-0 translate-y-4 font-inter text-base md:text-xl text-gray-400 tracking-wide max-w-2xl mx-auto mb-12">
            Where Legends Are Bought & Dynasties Are Built
          </p>

          {/* Element 6: Floating Card Fan */}
          <div className="relative h-[280px] w-full max-w-[400px] mx-auto mb-16 perspective-1000">
            <AnimatePresence>
              {/* Left Card */}
              {players[1] && (
                <motion.div
                  initial={{ opacity: 0, scale: 0, x: -100, rotate: -40 }}
                  animate={{ opacity: 1, scale: 0.9, x: -80, rotate: -15, y: 10 }}
                  transition={{ delay: 1.8, type: "spring", stiffness: 100 }}
                  className="absolute left-1/2 top-0 -ml-[60px] z-10"
                >
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <FifaCard player={players[1]} size="sm" interactive={false} />
                  </motion.div>
                </motion.div>
              )}

              {/* Right Card */}
              {players[2] && (
                <motion.div
                  initial={{ opacity: 0, scale: 0, x: 100, rotate: 40 }}
                  animate={{ opacity: 1, scale: 0.9, x: 80, rotate: 15, y: 10 }}
                  transition={{ delay: 2.0, type: "spring", stiffness: 100 }}
                  className="absolute left-1/2 top-0 -ml-[60px] z-10"
                >
                  <motion.div
                    animate={{ y: [0, -12, 0] }}
                    transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                  >
                    <FifaCard player={players[2]} size="sm" interactive={false} />
                  </motion.div>
                </motion.div>
              )}

              {/* Center Card */}
              {players[0] && (
                <motion.div
                  initial={{ opacity: 0, scale: 0, y: 50 }}
                  animate={{ opacity: 1, scale: 1.1, y: -20, rotate: 0 }}
                  transition={{ delay: 1.9, type: "spring", stiffness: 120 }}
                  className="absolute left-1/2 top-0 -ml-[60px] z-30"
                >
                  <motion.div
                    animate={{ y: [-20, -35, -20] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  >
                    <FifaCard player={players[0]} size="sm" interactive={true} />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {players.length === 0 && (
              <div className="text-gray-500 text-sm italic mt-20">Loading Top Players...</div>
            )}
          </div>

          {/* Element 7: CTA Buttons */}
          <div className="flex flex-col md:flex-row gap-6 items-center justify-center w-full z-40">
            <Link href="/gallery">
              <button className="hero-btn opacity-0 translate-y-5 relative px-10 py-4 bg-gradient-to-br from-[#ffd700] via-[#d4af37] to-[#b8941e] text-black font-teko font-bold text-xl tracking-widest rounded-sm shadow-[0_4px_15px_rgba(212,175,55,0.3)] hover:shadow-[0_8px_25px_rgba(212,175,55,0.5)] hover:-translate-y-1 active:translate-y-0 transition-all duration-300 group">
                <span className="relative z-10 flex items-center gap-2">
                  EXPLORE PLAYERS <ArrowRight size={20} />
                </span>
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              </button>
            </Link>

            <Link href="/teams">
              <button className="hero-btn opacity-0 translate-y-5 px-10 py-4 bg-transparent border border-[#d4af37]/40 text-[#d4af37] font-teko font-bold text-xl tracking-widest rounded-sm hover:bg-[#d4af37]/10 hover:border-[#d4af37] transition-all duration-300">
                VIEW TEAMS
              </button>
            </Link>
          </div>

        </motion.div>

        {/* Element 8: Scroll Indicator */}
        <motion.div
          style={{ opacity: scrollIndicatorOpacity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-30"
        >
          <div className="w-[20px] h-[36px] border border-white/20 rounded-full flex justify-center p-1">
            <motion.div
              animate={{ y: [0, 12, 0], opacity: [1, 0, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              className="w-[2px] h-[6px] bg-gold rounded-full"
            />
          </div>
          <span className="text-[10px] uppercase tracking-[0.3em] text-gray-500 font-bold">Scroll</span>
        </motion.div>
      </section>


      {/* --- SECTION 2: STATS --- */}
      <section className="relative py-24 min-h-[50vh] flex items-center bg-[#050810]">
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

        <div className="max-w-7xl mx-auto px-6 w-full">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-0 relative">
            {/* Divider Lines (Desktop) */}
            <div className="hidden md:block absolute left-1/3 top-1/2 -translate-y-1/2 w-[1px] h-24 bg-gradient-to-b from-transparent via-gold/20 to-transparent" />
            <div className="hidden md:block absolute right-1/3 top-1/2 -translate-y-1/2 w-[1px] h-24 bg-gradient-to-b from-transparent via-gold/20 to-transparent" />

            <StatBlock label="Players" value={stats.playerCount} icon={Users} delay={0} />
            <StatBlock label="Teams" value={stats.teamCount} icon={Shield} delay={0.2} />
            <StatBlock label="Total Budget" value={stats.teamCount * 10000} prefix="₹" icon={Trophy} delay={0.4} />
          </div>
        </div>
      </section>


      {/* --- SECTION 3: HOW IT WORKS --- */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-gradient opacity-50 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-4 mb-4">
              <div className="w-12 h-[1px] bg-gold/50" />
              <h2 className="text-3xl md:text-4xl font-oswald font-bold uppercase text-transparent bg-clip-text bg-gradient-to-b from-white to-gold tracking-wide">
                HOW IT WORKS
              </h2>
              <div className="w-12 h-[1px] bg-gold/50" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <StepCard
              step="01"
              title="Cards Revealed"
              desc="Players are unveiled with cinematic flair and detailed stats."
              icon={Sparkles}
              delay={0}
            />
            <StepCard
              step="02"
              title="Teams Bid"
              desc="Managers compete in high-stakes auctions to secure top talent."
              icon={Gavel}
              delay={0.2}
            />
            <StepCard
              step="03"
              title="Squads Built"
              desc="Complete your roster and prepare for the ultimate championship."
              icon={Trophy}
              delay={0.4}
            />
          </div>
        </div>
      </section>


      {/* --- FOOTER --- */}
      <footer className="py-12 border-t border-white/5 bg-[#030508] text-center">
        <div className="max-w-7xl mx-auto px-6">
          <h3 className="text-2xl font-teko font-bold text-gold uppercase tracking-widest mb-4">IT SUPER LEAGUE</h3>
          <p className="text-gray-500 text-xs font-inter mb-6">© 2026 IT Super League. All rights reserved.</p>
          <div className="flex justify-center gap-6 text-xs text-gray-500 uppercase tracking-wider">
            <Link href="/gallery" className="hover:text-gold transition-colors">Players</Link>
            <Link href="/teams" className="hover:text-gold transition-colors">Teams</Link>
            <Link href="/admin/players" className="hover:text-gold transition-colors">Admin</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

// --- SUBCOMPONENTS ---

function StatBlock({ label, value, prefix = "", icon: Icon, delay }: { label: string, value: number, prefix?: string, icon: any, delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.6 }}
      className="flex flex-col items-center text-center"
    >
      <div className="w-16 h-16 mb-6 relative flex items-center justify-center">
        {/* Hexagon Border */}
        <div className="absolute inset-0 bg-gold/5 opacity-50" style={{ clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)" }} />
        <div className="absolute inset-[1px] bg-[#050810]" style={{ clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)" }} />
        <Icon size={28} className="text-gold relative z-10" />
      </div>
      <Counter value={value} prefix={prefix} />
      <span className="text-xs font-bold font-inter text-gray-500 uppercase tracking-[0.2em] mt-2">{label}</span>
    </motion.div>
  );
}

function Counter({ value, prefix }: { value: number, prefix: string }) {
  const [count, setCount] = useState(0);
  const nodeRef = useRef(null);
  const isInView = useIsInView(nodeRef);

  useEffect(() => {
    if (isInView) {
      const controls = gsap.to({ v: 0 }, {
        v: value,
        duration: 2,
        ease: "power2.out",
        onUpdate: function () {
          setCount(Math.ceil(this.targets()[0].v));
        }
      });
      return () => { controls.kill(); };
    }
  }, [isInView, value]);

  return (
    <div ref={nodeRef} className="text-5xl md:text-6xl font-orbitron font-bold text-gold">
      {prefix}{count.toLocaleString()}
    </div>
  );
}

function useIsInView(ref: React.RefObject<Element | null>) {
  const [isIntersecting, setIntersecting] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setIntersecting(entry.isIntersecting));
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);

  return isIntersecting;
}

function StepCard({ step, title, desc, icon: Icon, delay }: { step: string, title: string, desc: string, icon: any, delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      className="group relative bg-[#0a0e1a]/60 backdrop-blur-sm border border-gold/10 rounded-xl p-8 hover:bg-[#0a0e1a]/80 hover:border-gold/30 hover:-translate-y-1 transition-all duration-300"
    >
      <div className="absolute top-2 right-4 text-6xl font-orbitron font-bold text-white/[0.03] select-none pointer-events-none group-hover:text-gold/[0.05] transition-colors">
        {step}
      </div>

      <div className="w-16 h-16 rounded-full border border-gold/20 flex items-center justify-center mb-6 bg-gold/5 group-hover:scale-110 transition-transform duration-300">
        <Icon size={24} className="text-gold" />
      </div>

      <h3 className="text-xl font-bold font-teko uppercase text-white mb-2 tracking-wide group-hover:text-gold transition-colors">{title}</h3>
      <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
    </motion.div>
  );
}
