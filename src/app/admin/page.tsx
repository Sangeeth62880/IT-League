import React from "react";
import Link from "next/link";

export default function AdminDashboardPage() {
    return (
        <main className="min-h-screen py-12 px-6" style={{ background: "linear-gradient(135deg, #0a0e1a, #0d1225)" }}>
            <div className="max-w-4xl mx-auto">
                <h1 className="text-4xl font-bold text-gold mb-8" style={{ fontFamily: "var(--font-oswald)" }}>
                    Admin Dashboard
                </h1>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Link href="/admin/players" className="p-6 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all">
                        <h2 className="text-xl font-bold text-white mb-2">Players</h2>
                        <p className="text-text-secondary">Manage player database</p>
                    </Link>

                    <Link href="/admin/teams" className="p-6 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all">
                        <h2 className="text-xl font-bold text-white mb-2">Teams</h2>
                        <p className="text-text-secondary">Manage teams and budgets</p>
                    </Link>

                    <Link href="/admin/auction-control" className="p-6 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all">
                        <h2 className="text-xl font-bold text-white mb-2">Auction Control</h2>
                        <p className="text-text-secondary">Run the live auction</p>
                    </Link>
                </div>
            </div>
        </main>
    );
}
