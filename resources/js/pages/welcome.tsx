import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { LogIn, ShieldCheck, UserPlus } from 'lucide-react';
import { showPortal } from '@/actions/App/Http/Controllers/PortalAuthController';
import ThemeToggle from '@/components/theme-toggle';
import { useAppearance } from '@/hooks/use-appearance';
import { DIGOS_SEAL_DATA_URI } from '@/lib/digos-seal-data';

export default function Welcome() {
    const { resolvedAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    return (
        <>
            <Head title="City Government of Digos — LGU Procurement" />

            <div
                className={`relative flex min-h-screen flex-col justify-between overflow-hidden font-sans antialiased transition-colors duration-500 ease-in-out select-none ${
                    isDark ? 'bg-[#071f38] text-white' : 'bg-[#e6f0fa] text-slate-900'
                }`}
            >
                {/* Top Tri-Color Accent Bar matching the Lungsod ng Digos Seal (Blue, Gold, Green) */}
                <div className="relative z-30 h-1.5 w-full bg-gradient-to-r from-[#1d70b8] via-[#f59e0b] to-[#15803d]" />

                {/* Full-Screen Background: Digos City Hall (3rd Photo) */}
                <div
                    className="pointer-events-none absolute inset-0 bg-cover bg-bottom bg-no-repeat scale-105 transition-opacity duration-500 ease-in-out"
                    style={{
                        backgroundImage: "url('/images/digos-city-hall-bg.jpg')",
                    }}
                />

                {/* Smooth Light / Dark Mode Overlay in Digos Seal Palette */}
                <div
                    className={`pointer-events-none absolute inset-0 transition-all duration-500 ease-in-out ${
                        isDark
                            ? 'bg-gradient-to-br from-[#072647]/90 via-[#0a3142]/86 to-[#083521]/90'
                            : 'bg-gradient-to-br from-white/80 via-sky-50/75 to-emerald-50/80 backdrop-blur-[1px]'
                    }`}
                />
                <div
                    className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ease-in-out ${
                        isDark
                            ? 'bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.14)_0%,transparent_65%)] opacity-100'
                            : 'bg-[radial-gradient(circle_at_center,rgba(29,112,184,0.10)_0%,transparent_65%)] opacity-100'
                    }`}
                />

                {/* Clean Floating Top Navigation Bar with Simple Sign In, Sign Up & Smooth Theme Toggle */}
                <header
                    className={`relative z-20 border-b backdrop-blur-md transition-colors duration-500 ease-in-out ${
                        isDark
                            ? 'border-white/15 bg-[#092b4d]/65'
                            : 'border-slate-200/80 bg-white/80 shadow-xs'
                    }`}
                >
                    <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
                        <div className="flex items-center gap-3.5">
                            <div className="h-11 w-11 overflow-hidden rounded-full border-2 border-[#f59e0b] bg-white p-0.5 shadow-md">
                                <img
                                    src={DIGOS_SEAL_DATA_URI}
                                    alt="Lungsod ng Digos Official Seal"
                                    className="h-full w-full rounded-full object-contain"
                                />
                            </div>
                            <div>
                                <p
                                    className={`text-[10px] font-bold tracking-[0.18em] uppercase transition-colors duration-500 ${
                                        isDark ? 'text-[#fbbf24]' : 'text-[#1d70b8]'
                                    }`}
                                >
                                    Republic of the Philippines • Province of Davao del Sur
                                </p>
                                <p
                                    className={`text-sm font-extrabold tracking-tight transition-colors duration-500 ${
                                        isDark ? 'text-white' : 'text-slate-900'
                                    }`}
                                >
                                    City Government of Digos — LGU Procurement
                                </p>
                            </div>
                        </div>

                        <nav className="flex items-center gap-3">
                            {/* Smooth Dark / Light Mode Toggle Button */}
                            <ThemeToggle />
                        </nav>
                    </div>
                </header>

                {/* Centered Main Hero Content */}
                <main className="relative z-10 mx-auto flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
                    {/* Centered Official Digos City Seal Logo */}
                    <div className="relative mb-6">
                        <div className="absolute -inset-4 rounded-full bg-gradient-to-tr from-[#1d70b8]/50 via-[#f59e0b]/45 to-[#15803d]/50 blur-xl" />
                        <div className="relative h-32 w-32 overflow-hidden rounded-full border-4 border-[#f59e0b] bg-white p-1 shadow-2xl ring-4 ring-white/30 sm:h-36 sm:w-36">
                            <img
                                src={DIGOS_SEAL_DATA_URI}
                                alt="Lungsod ng Digos Official Seal"
                                className="h-full w-full rounded-full object-contain"
                            />
                        </div>
                    </div>

                    {/* Centered Committee & RA 9184 Badge */}
                    <div className="mb-5 flex flex-col items-center gap-2">
                        <span
                            className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-extrabold tracking-[0.15em] uppercase shadow-sm backdrop-blur-xs transition-colors duration-500 ${
                                isDark
                                    ? 'border-[#f59e0b]/60 bg-[#f59e0b]/20 text-[#fde68a]'
                                    : 'border-[#f59e0b]/50 bg-amber-50/90 text-amber-900'
                            }`}
                        >
                            <ShieldCheck className="h-4 w-4 text-[#f59e0b]" />
                            Bids and Awards Committee (BAC)
                        </span>
                        <span
                            className={`text-xs font-bold tracking-[0.22em] uppercase transition-colors duration-500 ${
                                isDark ? 'text-sky-200' : 'text-[#1d70b8]'
                            }`}
                        >
                            Lungsod ng Digos • Davao del Sur
                        </span>
                    </div>

                    {/* Large Centered Title matching the Logo's Blue, Gold, and Green Palette */}
                    <h1
                        className={`max-w-5xl text-4xl font-extrabold tracking-tight transition-colors duration-500 sm:text-6xl lg:text-7xl lg:leading-[1.08] ${
                            isDark ? 'text-white drop-shadow-md' : 'text-[#0b2545]'
                        }`}
                    >
                        Electronic Procurement &amp;{' '}
                        <span
                            className={`bg-clip-text text-transparent ${
                                isDark
                                    ? 'bg-gradient-to-r from-[#7dd3fc] via-[#fde047] to-[#86efac]'
                                    : 'bg-gradient-to-r from-[#1d70b8] via-[#d97706] to-[#15803d]'
                            }`}
                        >
                            Assisted Bid Eligibility Portal
                        </span>
                    </h1>

                    {/* Centered Subtitle */}
                    <p
                        className={`mt-6 max-w-3xl text-base font-medium leading-relaxed transition-colors duration-500 sm:text-lg md:text-xl ${
                            isDark ? 'text-sky-100/95' : 'text-[#1e293b]'
                        }`}
                    >
                        Official digital procurement gateway of the City Government of Digos, integrated with the{' '}
                        <strong
                            className={`font-extrabold ${
                                isDark ? 'text-[#fde047]' : 'text-[#1d70b8]'
                            }`}
                        >
                            BAC Pre-Screener
                        </strong>{' '}
                        — a decision-support document classification and statutory legal clause verification system for BAC review and approval.
                    </p>

                    {/* Simple Centered Sign In & Sign Up Buttons */}
                    <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                        <Link
                            href={showPortal.url({ query: { tab: 'signin' } })}
                            className="inline-flex min-w-[170px] items-center justify-center gap-2.5 rounded-xl border border-sky-300/30 bg-[#1d70b8] px-8 py-4 text-base font-extrabold text-white shadow-xl shadow-blue-950/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1e88e5]"
                        >
                            <LogIn className="h-5 w-5 text-[#fde047]" />
                            Sign In
                        </Link>

                        <Link
                            href={showPortal.url({ query: { tab: 'signup' } })}
                            className="inline-flex min-w-[170px] items-center justify-center gap-2.5 rounded-xl border border-emerald-300/30 bg-[#15803d] px-8 py-4 text-base font-extrabold text-white shadow-xl shadow-emerald-950/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#16a34a]"
                        >
                            <UserPlus className="h-5 w-5 text-[#fde047]" />
                            Sign Up
                        </Link>
                    </div>
                </main>

                {/* Minimal Bottom Bar */}
                <footer
                    className={`relative z-20 border-t px-6 py-3.5 text-center text-xs font-medium backdrop-blur-md transition-colors duration-500 ease-in-out ${
                        isDark
                            ? 'border-white/15 bg-[#082642]/70 text-sky-200/80'
                            : 'border-slate-200/80 bg-white/75 text-slate-600'
                    }`}
                >
                    Lungsod ng Digos • Bids and Awards Committee (BAC) • Province of Davao del Sur
                </footer>
            </div>
        </>
    );
}
