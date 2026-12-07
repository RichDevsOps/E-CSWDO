import React, { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Building2,
    CheckCircle2,
    LogIn,
    ShieldCheck,
    Truck,
    UserPlus,
} from 'lucide-react';
import {
    login as portalLogin,
    quickSwitch,
    registerBidder,
} from '@/actions/App/Http/Controllers/PortalAuthController';
import ThemeToggle from '@/components/theme-toggle';
import { useAppearance } from '@/hooks/use-appearance';
import { DIGOS_SEAL_DATA_URI } from '@/lib/digos-seal-data';
import { home } from '@/routes';

export default function PortalAuth({ initialTab = 'signin' }: { initialTab?: string }) {
    const { resolvedAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    const [activeTab, setActiveTab] = useState<'signin' | 'signup' | 'forgot'>(
        initialTab === 'signup' || initialTab === 'bidder-register'
            ? 'signup'
            : 'signin'
    );
    const [forgotEmail, setForgotEmail] = useState('');
    const [forgotSent, setForgotSent] = useState(false);

    const loginForm = useForm({
        email: '',
        password: '',
        remember: true,
    });

    const registerForm = useForm({
        company_name: '',
        contact_person: '',
        email: '',
        phone: '',
        tin_number: '',
        password: '',
    });

    const switchTab = (tab: 'signin' | 'signup' | 'forgot') => {
        setActiveTab(tab);
        setForgotSent(false);
        loginForm.clearErrors();
        registerForm.clearErrors();
    };

    const handleLoginSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        loginForm.post(portalLogin.url());
    };

    const handleRegisterSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        registerForm.post(registerBidder.url());
    };

    const handleDemoLogin = (email: string) => {
        loginForm.setData({
            email,
            password: 'password',
            remember: true,
        });
        router.post(quickSwitch.url(), { email });
    };

    return (
        <>
            <Head title="Sign In / Sign Up — Digos City LGU Procurement" />

            <div
                className={`relative flex min-h-screen flex-col justify-center overflow-hidden py-10 font-sans antialiased transition-colors duration-500 ease-in-out ${
                    isDark ? 'bg-[#071f38]' : 'bg-[#e6f0fa]'
                }`}
            >
                {/* Top Tri-Color Seal Accent Bar */}
                <div className="fixed top-0 right-0 left-0 z-30 h-1.5 bg-gradient-to-r from-[#1d70b8] via-[#f59e0b] to-[#15803d]" />

                {/* Background: 3rd Photo (Digos City Hall) */}
                <div
                    className="pointer-events-none fixed inset-0 bg-cover bg-bottom bg-no-repeat scale-105"
                    style={{ backgroundImage: "url('/images/digos-city-hall-bg.jpg')" }}
                />
                <div
                    className={`pointer-events-none fixed inset-0 backdrop-blur-xs transition-colors duration-500 ease-in-out ${
                        isDark
                            ? 'bg-gradient-to-br from-[#072647]/90 via-[#0a3142]/86 to-[#083521]/90'
                            : 'bg-gradient-to-br from-white/80 via-sky-50/75 to-emerald-50/80'
                    }`}
                />

                <div className="relative z-10 mx-auto w-full max-w-4xl px-4">
                    {/* Top Return Link + Smooth Theme Toggle */}
                    <div className="mb-5 flex items-center justify-between text-xs">
                        <Link
                            href={home.url()}
                            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 font-semibold backdrop-blur-md transition-all duration-300 ${
                                isDark
                                    ? 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                                    : 'border-slate-300 bg-white/90 text-slate-800 shadow-2xs hover:bg-white'
                            }`}
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            Back to Home
                        </Link>

                        <div className="flex items-center gap-3">
                            <span
                                className={`hidden font-bold tracking-wider uppercase sm:inline ${
                                    isDark ? 'text-[#fde047]' : 'text-[#1d70b8]'
                                }`}
                            >
                                Lungsod ng Digos • Davao del Sur
                            </span>
                            <ThemeToggle />
                        </div>
                    </div>

                    <div
                        className={`grid overflow-hidden rounded-2xl border shadow-2xl transition-colors duration-500 md:grid-cols-12 ${
                            isDark
                                ? 'border-white/15 bg-slate-900 text-white'
                                : 'border-slate-200/90 bg-white text-slate-900'
                        }`}
                    >
                        {/* Left Branding Panel in Digos Seal Royal Blue & Emerald Green Gradient */}
                        <div className="flex flex-col justify-between bg-gradient-to-b from-[#0c3b6e] via-[#0e4756] to-[#0d4d31] p-8 text-white md:col-span-5">
                            <div className="flex flex-col items-center text-center">
                                <div className="relative mb-4">
                                    <div className="absolute -inset-2 rounded-full bg-[#f59e0b]/30 blur-md" />
                                    <div className="relative h-24 w-24 overflow-hidden rounded-full border-3 border-[#f59e0b] bg-white p-1 shadow-xl">
                                        <img
                                            src={DIGOS_SEAL_DATA_URI}
                                            alt="Lungsod ng Digos Seal"
                                            className="h-full w-full rounded-full object-contain"
                                        />
                                    </div>
                                </div>
                                <div className="text-[11px] font-extrabold tracking-[0.18em] text-[#fde047] uppercase">
                                    Lungsod ng Digos
                                </div>
                                <h1 className="mt-1 text-xl font-extrabold tracking-tight text-white">
                                    LGU Procurement
                                </h1>
                                <p className="text-xs text-sky-200">
                                    Bids and Awards Committee (BAC)
                                </p>

                                <div className="mt-6 w-full space-y-3 text-left text-xs text-sky-100">
                                    <div className="space-y-2.5 rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs">
                                        <div className="font-bold text-[#fde047]">
                                            Unified Access Portal
                                        </div>
                                        <ul className="space-y-2.5 text-[11px] leading-relaxed">
                                            <li className="flex items-start gap-2">
                                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#fde047]" />
                                                <span>
                                                    <strong className="text-white">
                                                        Sign In:
                                                    </strong>{' '}
                                                    For City Hall personnel and accredited Suppliers/Bidders.
                                                </span>
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" />
                                                <span>
                                                    <strong className="text-white">
                                                        Sign Up:
                                                    </strong>{' '}
                                                    Register your business to submit RA 9184 bid documents to the BAC Pre-Screener.
                                                </span>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 border-t border-white/15 pt-4 text-center text-[11px] text-sky-200/80">
                                Lungsod ng Digos • Davao del Sur
                            </div>
                        </div>

                        {/* Right Form Area */}
                        <div className="p-8 md:col-span-7">
                            {/* Sign In Form */}
                            {activeTab === 'signin' && (
                                <form onSubmit={handleLoginSubmit} className="space-y-4">
                                    <div>
                                        <h2
                                            className={`text-2xl font-extrabold tracking-tight ${
                                                isDark ? 'text-white' : 'text-slate-900'
                                            }`}
                                        >
                                            Sign In
                                        </h2>
                                        <p
                                            className={`mt-1 text-xs ${
                                                isDark ? 'text-slate-400' : 'text-slate-500'
                                            }`}
                                        >
                                            Enter your email and password to access the Digos City LGU Procurement Portal.
                                        </p>
                                    </div>

                                    {loginForm.errors.email && (
                                        <div className="rounded-lg border border-red-300 bg-red-500/10 p-3 text-xs font-medium text-red-500">
                                            {loginForm.errors.email}
                                        </div>
                                    )}

                                    <div>
                                        <label
                                            className={`mb-1.5 block text-xs font-semibold ${
                                                isDark ? 'text-slate-300' : 'text-slate-700'
                                            }`}
                                        >
                                            Email Address
                                        </label>
                                        <input
                                            type="email"
                                            required
                                            value={loginForm.data.email}
                                            onChange={(e) =>
                                                loginForm.setData('email', e.target.value)
                                            }
                                            className={`w-full rounded-lg border px-3.5 py-2.5 text-sm transition focus:border-[#1d70b8] focus:ring-2 focus:ring-[#1d70b8]/20 focus:outline-hidden ${
                                                isDark
                                                    ? 'border-slate-700 bg-slate-800/80 text-white placeholder-slate-500'
                                                    : 'border-slate-300 bg-slate-50/50 text-slate-900 focus:bg-white'
                                            }`}
                                            placeholder="name@egovdigos.com"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            className={`mb-1.5 block text-xs font-semibold ${
                                                isDark ? 'text-slate-300' : 'text-slate-700'
                                            }`}
                                        >
                                            Password
                                        </label>
                                        <input
                                            type="password"
                                            required
                                            value={loginForm.data.password}
                                            onChange={(e) =>
                                                loginForm.setData('password', e.target.value)
                                            }
                                            placeholder="••••••••"
                                            className={`w-full rounded-lg border px-3.5 py-2.5 text-sm transition focus:border-[#1d70b8] focus:ring-2 focus:ring-[#1d70b8]/20 focus:outline-hidden ${
                                                isDark
                                                    ? 'border-slate-700 bg-slate-800/80 text-white placeholder-slate-500'
                                                    : 'border-slate-300 bg-slate-50/50 text-slate-900 focus:bg-white'
                                            }`}
                                        />
                                    </div>

                                    {/* Forgot Password below Password input */}
                                    <div className="flex items-center justify-between pt-0.5">
                                        <label
                                            className={`flex items-center gap-2 text-xs ${
                                                isDark ? 'text-slate-300' : 'text-slate-600'
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={loginForm.data.remember}
                                                onChange={(e) =>
                                                    loginForm.setData(
                                                        'remember',
                                                        e.target.checked
                                                    )
                                                }
                                                className="rounded border-slate-300"
                                            />
                                            Keep me signed in
                                        </label>

                                        <button
                                            type="button"
                                            onClick={() => switchTab('forgot')}
                                            className={`text-xs font-semibold hover:underline ${
                                                isDark
                                                    ? 'text-sky-400 hover:text-sky-300'
                                                    : 'text-[#1d70b8] hover:text-blue-700'
                                            }`}
                                        >
                                            Forgot password?
                                        </button>
                                    </div>

                                    {/* Sign In Button + "Don't have an account? Sign Up" Link */}
                                    <div className="space-y-3.5 pt-1">
                                        <button
                                            type="submit"
                                            disabled={loginForm.processing}
                                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1d70b8] py-3 text-sm font-bold text-white shadow-md shadow-blue-900/15 transition hover:bg-[#1e88e5] disabled:opacity-50"
                                        >
                                            <LogIn className="h-4 w-4 text-[#fde047]" />
                                            {loginForm.processing ? 'Signing In...' : 'Sign In'}
                                        </button>

                                        <p
                                            className={`text-center text-xs ${
                                                isDark ? 'text-slate-400' : 'text-slate-600'
                                            }`}
                                        >
                                            Don&apos;t have an account?{' '}
                                            <button
                                                type="button"
                                                onClick={() => switchTab('signup')}
                                                className={`font-extrabold hover:underline ${
                                                    isDark
                                                        ? 'text-[#fde047] hover:text-amber-300'
                                                        : 'text-[#15803d] hover:text-emerald-700'
                                                }`}
                                            >
                                                Sign Up
                                            </button>
                                        </p>
                                    </div>

                                    {/* Demo Accounts Section: Super Admin, Admin, Bidder */}
                                    <div
                                        className={`mt-5 border-t pt-4 ${
                                            isDark ? 'border-slate-800' : 'border-slate-200'
                                        }`}
                                    >
                                        <div className="mb-2.5 flex items-center justify-between">
                                            <span
                                                className={`text-[11px] font-extrabold tracking-wider uppercase ${
                                                    isDark ? 'text-amber-400' : 'text-slate-600'
                                                }`}
                                            >
                                                Quick Demo Accounts (Password: password)
                                            </span>
                                            <span
                                                className={`text-[10px] font-medium ${
                                                    isDark ? 'text-slate-400' : 'text-slate-400'
                                                }`}
                                            >
                                                Click to Sign In
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                            {/* Super Admin Demo */}
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDemoLogin('howard@egovdigos.com')
                                                }
                                                className={`group flex flex-col items-start rounded-xl border p-2.5 text-left transition-all hover:-translate-y-0.5 ${
                                                    isDark
                                                        ? 'border-blue-500/30 bg-blue-500/10 hover:border-blue-400 hover:bg-blue-500/20'
                                                        : 'border-blue-200 bg-blue-50/70 hover:border-[#1d70b8] hover:bg-blue-50'
                                                }`}
                                            >
                                                <div className="flex w-full items-center justify-between">
                                                    <span
                                                        className={`inline-flex items-center gap-1 text-[11px] font-extrabold ${
                                                            isDark
                                                                ? 'text-sky-300'
                                                                : 'text-[#1d70b8]'
                                                        }`}
                                                    >
                                                        <ShieldCheck className="h-3.5 w-3.5" />
                                                        Super Admin
                                                    </span>
                                                </div>
                                                <span
                                                    className={`mt-1 truncate w-full text-[10px] font-semibold ${
                                                        isDark ? 'text-white' : 'text-slate-800'
                                                    }`}
                                                >
                                                    Howard Tresplacios
                                                </span>
                                                <span
                                                    className={`truncate w-full font-mono text-[9px] ${
                                                        isDark
                                                            ? 'text-slate-400'
                                                            : 'text-slate-500'
                                                    }`}
                                                >
                                                    howard@egovdigos.com
                                                </span>
                                            </button>

                                            {/* Admin (BAC Secretariat) Demo */}
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDemoLogin('bac@egovdigos.com')
                                                }
                                                className={`group flex flex-col items-start rounded-xl border p-2.5 text-left transition-all hover:-translate-y-0.5 ${
                                                    isDark
                                                        ? 'border-amber-500/30 bg-amber-500/10 hover:border-amber-400 hover:bg-amber-500/20'
                                                        : 'border-amber-200 bg-amber-50/80 hover:border-amber-500 hover:bg-amber-50'
                                                }`}
                                            >
                                                <div className="flex w-full items-center justify-between">
                                                    <span
                                                        className={`inline-flex items-center gap-1 text-[11px] font-extrabold ${
                                                            isDark
                                                                ? 'text-amber-300'
                                                                : 'text-amber-800'
                                                        }`}
                                                    >
                                                        <Building2 className="h-3.5 w-3.5" />
                                                        Admin (BAC)
                                                    </span>
                                                </div>
                                                <span
                                                    className={`mt-1 truncate w-full text-[10px] font-semibold ${
                                                        isDark ? 'text-white' : 'text-slate-800'
                                                    }`}
                                                >
                                                    Atty. Maria Santos
                                                </span>
                                                <span
                                                    className={`truncate w-full font-mono text-[9px] ${
                                                        isDark
                                                            ? 'text-slate-400'
                                                            : 'text-slate-500'
                                                    }`}
                                                >
                                                    bac@egovdigos.com
                                                </span>
                                            </button>

                                            {/* Bidder (Supplier Account) Demo */}
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDemoLogin('bidder@supplier.com')
                                                }
                                                className={`group flex flex-col items-start rounded-xl border p-2.5 text-left transition-all hover:-translate-y-0.5 ${
                                                    isDark
                                                        ? 'border-emerald-500/30 bg-emerald-500/10 hover:border-emerald-400 hover:bg-emerald-500/20'
                                                        : 'border-emerald-200 bg-emerald-50/80 hover:border-[#15803d] hover:bg-emerald-50'
                                                }`}
                                            >
                                                <div className="flex w-full items-center justify-between">
                                                    <span
                                                        className={`inline-flex items-center gap-1 text-[11px] font-extrabold ${
                                                            isDark
                                                                ? 'text-emerald-300'
                                                                : 'text-[#15803d]'
                                                        }`}
                                                    >
                                                        <Truck className="h-3.5 w-3.5" />
                                                        Bidder
                                                    </span>
                                                </div>
                                                <span
                                                    className={`mt-1 truncate w-full text-[10px] font-semibold ${
                                                        isDark ? 'text-white' : 'text-slate-800'
                                                    }`}
                                                >
                                                    Davao Del Sur Supply
                                                </span>
                                                <span
                                                    className={`truncate w-full font-mono text-[9px] ${
                                                        isDark
                                                            ? 'text-slate-400'
                                                            : 'text-slate-500'
                                                    }`}
                                                >
                                                    bidder@supplier.com
                                                </span>
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            )}

                            {/* Tab 2: Simple Sign Up Form */}
                            {activeTab === 'signup' && (
                                <form
                                    onSubmit={handleRegisterSubmit}
                                    className="mt-6 space-y-3.5"
                                >
                                    <div>
                                        <h2
                                            className={`text-xl font-bold tracking-tight ${
                                                isDark ? 'text-white' : 'text-slate-900'
                                            }`}
                                        >
                                            Sign Up
                                        </h2>
                                        <p
                                            className={`mt-1 text-xs ${
                                                isDark ? 'text-slate-400' : 'text-slate-500'
                                            }`}
                                        >
                                            Create a Supplier / Bidder account to participate in Digos City LGU biddings.
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                        <div className="sm:col-span-2">
                                            <label
                                                className={`mb-1 block text-xs font-semibold ${
                                                    isDark ? 'text-slate-300' : 'text-slate-700'
                                                }`}
                                            >
                                                Company / Business Name *
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={registerForm.data.company_name}
                                                onChange={(e) =>
                                                    registerForm.setData(
                                                        'company_name',
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Registered Business Name"
                                                className={`w-full rounded-lg border px-3.5 py-2 text-xs focus:border-[#15803d] focus:outline-hidden ${
                                                    isDark
                                                        ? 'border-slate-700 bg-slate-800/80 text-white placeholder-slate-500'
                                                        : 'border-slate-300 bg-slate-50/50 text-slate-900 focus:bg-white'
                                                }`}
                                            />
                                        </div>

                                        <div>
                                            <label
                                                className={`mb-1 block text-xs font-semibold ${
                                                    isDark ? 'text-slate-300' : 'text-slate-700'
                                                }`}
                                            >
                                                Authorized Contact Person *
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={registerForm.data.contact_person}
                                                onChange={(e) =>
                                                    registerForm.setData(
                                                        'contact_person',
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Full Name"
                                                className={`w-full rounded-lg border px-3.5 py-2 text-xs focus:border-[#15803d] focus:outline-hidden ${
                                                    isDark
                                                        ? 'border-slate-700 bg-slate-800/80 text-white placeholder-slate-500'
                                                        : 'border-slate-300 bg-slate-50/50 text-slate-900 focus:bg-white'
                                                }`}
                                            />
                                        </div>

                                        <div>
                                            <label
                                                className={`mb-1 block text-xs font-semibold ${
                                                    isDark ? 'text-slate-300' : 'text-slate-700'
                                                }`}
                                            >
                                                TIN Number *
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={registerForm.data.tin_number}
                                                onChange={(e) =>
                                                    registerForm.setData(
                                                        'tin_number',
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="000-000-000-000"
                                                className={`w-full rounded-lg border px-3.5 py-2 text-xs focus:border-[#15803d] focus:outline-hidden ${
                                                    isDark
                                                        ? 'border-slate-700 bg-slate-800/80 text-white placeholder-slate-500'
                                                        : 'border-slate-300 bg-slate-50/50 text-slate-900 focus:bg-white'
                                                }`}
                                            />
                                        </div>

                                        <div>
                                            <label
                                                className={`mb-1 block text-xs font-semibold ${
                                                    isDark ? 'text-slate-300' : 'text-slate-700'
                                                }`}
                                            >
                                                Email Address *
                                            </label>
                                            <input
                                                type="email"
                                                required
                                                value={registerForm.data.email}
                                                onChange={(e) =>
                                                    registerForm.setData('email', e.target.value)
                                                }
                                                placeholder="bids@company.com"
                                                className={`w-full rounded-lg border px-3.5 py-2 text-xs focus:border-[#15803d] focus:outline-hidden ${
                                                    isDark
                                                        ? 'border-slate-700 bg-slate-800/80 text-white placeholder-slate-500'
                                                        : 'border-slate-300 bg-slate-50/50 text-slate-900 focus:bg-white'
                                                }`}
                                            />
                                            {registerForm.errors.email && (
                                                <p className="mt-1 text-[11px] text-red-500">
                                                    {registerForm.errors.email}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label
                                                className={`mb-1 block text-xs font-semibold ${
                                                    isDark ? 'text-slate-300' : 'text-slate-700'
                                                }`}
                                            >
                                                Phone / Mobile Number *
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={registerForm.data.phone}
                                                onChange={(e) =>
                                                    registerForm.setData('phone', e.target.value)
                                                }
                                                placeholder="09XX-XXX-XXXX"
                                                className={`w-full rounded-lg border px-3.5 py-2 text-xs focus:border-[#15803d] focus:outline-hidden ${
                                                    isDark
                                                        ? 'border-slate-700 bg-slate-800/80 text-white placeholder-slate-500'
                                                        : 'border-slate-300 bg-slate-50/50 text-slate-900 focus:bg-white'
                                                }`}
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label
                                                className={`mb-1 block text-xs font-semibold ${
                                                    isDark ? 'text-slate-300' : 'text-slate-700'
                                                }`}
                                            >
                                                Password *
                                            </label>
                                            <input
                                                type="password"
                                                required
                                                value={registerForm.data.password}
                                                onChange={(e) =>
                                                    registerForm.setData(
                                                        'password',
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Minimum 6 characters"
                                                className={`w-full rounded-lg border px-3.5 py-2 text-xs focus:border-[#15803d] focus:outline-hidden ${
                                                    isDark
                                                        ? 'border-slate-700 bg-slate-800/80 text-white placeholder-slate-500'
                                                        : 'border-slate-300 bg-slate-50/50 text-slate-900 focus:bg-white'
                                                }`}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-3.5 pt-1">
                                        <button
                                            type="submit"
                                            disabled={registerForm.processing}
                                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#15803d] py-3 text-sm font-bold text-white shadow-md shadow-emerald-900/15 transition hover:bg-[#16a34a] disabled:opacity-50"
                                        >
                                            <UserPlus className="h-4 w-4 text-[#fde047]" />
                                            {registerForm.processing ? 'Signing Up...' : 'Sign Up'}
                                        </button>

                                        <p
                                            className={`text-center text-xs ${
                                                isDark ? 'text-slate-400' : 'text-slate-600'
                                            }`}
                                        >
                                            Already have an account?{' '}
                                            <button
                                                type="button"
                                                onClick={() => switchTab('signin')}
                                                className={`font-extrabold hover:underline ${
                                                    isDark
                                                        ? 'text-sky-400 hover:text-sky-300'
                                                        : 'text-[#1d70b8] hover:text-blue-700'
                                                }`}
                                            >
                                                Sign In
                                            </button>
                                        </p>
                                    </div>
                                </form>
                            )}

                            {/* Forgot Password View */}
                            {activeTab === 'forgot' && (
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        setForgotSent(true);
                                    }}
                                    className="space-y-4"
                                >
                                    <div>
                                        <h2
                                            className={`text-2xl font-extrabold tracking-tight ${
                                                isDark ? 'text-white' : 'text-slate-900'
                                            }`}
                                        >
                                            Forgot Password
                                        </h2>
                                        <p
                                            className={`mt-1 text-xs ${
                                                isDark ? 'text-slate-400' : 'text-slate-500'
                                            }`}
                                        >
                                            Enter your registered email address and we will send a password reset link.
                                        </p>
                                    </div>

                                    {forgotSent && (
                                        <div className="rounded-lg border border-emerald-300 bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-500">
                                            Password reset instructions have been sent to{' '}
                                            <strong>{forgotEmail}</strong>.
                                        </div>
                                    )}

                                    <div>
                                        <label
                                            className={`mb-1.5 block text-xs font-semibold ${
                                                isDark ? 'text-slate-300' : 'text-slate-700'
                                            }`}
                                        >
                                            Email Address
                                        </label>
                                        <input
                                            type="email"
                                            required
                                            value={forgotEmail}
                                            onChange={(e) => setForgotEmail(e.target.value)}
                                            placeholder="name@egovdigos.com"
                                            className={`w-full rounded-lg border px-3.5 py-2.5 text-sm transition focus:border-[#1d70b8] focus:ring-2 focus:ring-[#1d70b8]/20 focus:outline-hidden ${
                                                isDark
                                                    ? 'border-slate-700 bg-slate-800/80 text-white placeholder-slate-500'
                                                    : 'border-slate-300 bg-slate-50/50 text-slate-900 focus:bg-white'
                                            }`}
                                        />
                                    </div>

                                    <div className="space-y-2.5 pt-1">
                                        <button
                                            type="submit"
                                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1d70b8] py-3 text-sm font-bold text-white shadow-md shadow-blue-900/15 transition hover:bg-[#1e88e5]"
                                        >
                                            Send Password Reset Link
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => switchTab('signin')}
                                            className={`flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition ${
                                                isDark
                                                    ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                                                    : 'border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200'
                                            }`}
                                        >
                                            Back to Sign In
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
