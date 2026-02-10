"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Shield, ArrowLeft } from "lucide-react";

export default function AdminSidebar() {
    const pathname = usePathname();

    const links = [
        { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
        { href: "/admin/players", label: "Players", icon: Users },
        { href: "/admin/teams", label: "Teams", icon: Shield },
    ];

    return (
        <aside className="fixed left-0 top-0 bottom-0 w-64 bg-[#0a0e1a] border-r border-white/10 z-50 flex flex-col pt-24 pb-6">
            <div className="px-6 mb-8">
                <h2 className="text-xl font-bold font-teko uppercase text-gold tracking-widest">Admin Panel</h2>
            </div>

            <nav className="flex-1 px-4 space-y-2">
                {links.map((link) => {
                    const isActive = pathname === link.href;
                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive
                                    ? "bg-gold text-black font-bold shadow-lg shadow-gold/20"
                                    : "text-gray-400 hover:text-white hover:bg-white/5"
                                }`}
                        >
                            <link.icon size={20} />
                            <span>{link.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="px-4 mt-auto">
                <Link
                    href="/"
                    className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-500 hover:text-white hover:bg-white/5 transition-all"
                >
                    <ArrowLeft size={20} />
                    <span>Back to Site</span>
                </Link>
            </div>
        </aside>
    );
}
