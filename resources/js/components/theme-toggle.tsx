import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useAppearance } from '@/hooks/use-appearance';

export default function ThemeToggle({ className = '' }: { className?: string }) {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    const toggleTheme = () => {
        updateAppearance(isDark ? 'light' : 'dark');
    };

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className={`group relative inline-flex h-9 w-[72px] shrink-0 cursor-pointer items-center rounded-full border p-1 transition-all duration-500 ease-in-out ${
                isDark
                    ? 'border-amber-400/40 bg-slate-900/90 shadow-inner shadow-black/60'
                    : 'border-sky-300/70 bg-sky-100/90 shadow-inner shadow-sky-900/10'
            } ${className}`}
        >
            {/* Background Track Icons */}
            <div className="flex w-full items-center justify-between px-1.5">
                <Sun
                    className={`h-3.5 w-3.5 transition-all duration-500 ${
                        isDark
                            ? 'scale-75 rotate-90 text-slate-500 opacity-50'
                            : 'scale-100 rotate-0 text-amber-500 opacity-100'
                    }`}
                />
                <Moon
                    className={`h-3.5 w-3.5 transition-all duration-500 ${
                        isDark
                            ? 'scale-100 rotate-0 text-amber-300 opacity-100'
                            : 'scale-75 -rotate-90 text-slate-400 opacity-50'
                    }`}
                />
            </div>

            {/* Smooth Sliding Thumb */}
            <span
                className={`pointer-events-none absolute left-1 flex h-7 w-7 items-center justify-center rounded-full shadow-md transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                    isDark
                        ? 'translate-x-[34px] bg-gradient-to-br from-[#1d70b8] to-[#0f172a] text-amber-300 ring-1 ring-amber-400/40'
                        : 'translate-x-0 bg-gradient-to-br from-white to-amber-50 text-amber-500 ring-1 ring-amber-300/60'
                }`}
            >
                {isDark ? (
                    <Moon className="h-3.5 w-3.5 transition-transform duration-500 rotate-0" />
                ) : (
                    <Sun className="h-3.5 w-3.5 transition-transform duration-500 rotate-0" />
                )}
            </span>
        </button>
    );
}

