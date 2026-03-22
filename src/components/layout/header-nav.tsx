'use client'
import Link from "next/link";
import { usePathname } from "next/navigation";

export function HeaderNav({ user }: { user?: { id?: string; name?: string | null; image?: string | null } | null }) {
    const pathname = usePathname();

    const navItems = [
        { name: "Central", href: "/home" },
        { name: "Partidas", href: "/matches" },
        { name: "Leaderboard", href: "/leaderboard" },
    ];

    return (
        <header className="flex flex-col md:flex-row justify-between items-center border-b border-zinc-800 pb-6 mb-8 gap-4">
            {/* Logo */}
            <div>
                <h1 className="text-4xl font-black text-yellow-500 tracking-tighter italic transform -skew-x-12">
                    MIX <span className="text-white">CREATOR</span>
                </h1>
            </div>

            {/* Navigation */}
            <nav className="flex items-center gap-1 bg-zinc-900/50 p-1 rounded-full border border-zinc-800">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link 
                            key={item.href} 
                            href={item.href}
                            className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                                isActive 
                                    ? 'bg-zinc-800 text-white shadow-md' 
                                    : 'text-zinc-500 hover:text-zinc-300'
                            }`}
                        >
                            {item.name}
                        </Link>
                    )
                })}
            </nav>

            {/* Profile Link */}
            {user?.id ? (
                <Link href={`/player/${user.id}`} className="flex items-center gap-3 group">
                    <div className="text-right hidden md:block">
                        <div className="text-xs font-bold text-white group-hover:text-yellow-500 transition">{user.name}</div>
                        <div className="text-[10px] text-zinc-600 font-mono">PERFIL</div>
                    </div>
                    <img src={user.image || ""} alt="" className="w-10 h-10 rounded-lg border border-zinc-700 group-hover:border-yellow-500 transition" />
                </Link>
            ) : (
                <Link href="/api/steam/login" className="text-xs font-bold bg-zinc-900 text-zinc-300 px-4 py-2 rounded-full border border-zinc-800 hover:border-yellow-500 hover:text-yellow-500 transition">
                    Entrar com Steam
                </Link>
            )}
        </header>
    );
}
