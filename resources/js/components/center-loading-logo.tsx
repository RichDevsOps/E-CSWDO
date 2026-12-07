import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { DIGOS_SEAL_DATA_URI } from '@/lib/digos-seal-data';

export default function CenterLoadingLogo() {
    const [visible, setVisible] = useState(true);
    const [mounted, setMounted] = useState(true);

    useEffect(() => {
        // Initial page load splash fade-out
        const initialTimer = window.setTimeout(() => {
            setVisible(false);
        }, 180);

        const unmountTimer = window.setTimeout(() => {
            setMounted(false);
        }, 480);

        let navHideTimer: number | null = null;
        let activeNavigation = false;
        let lastUserActionTime = 0;

        // Track explicit user clicks, form submits, or Enter key presses
        // so mouse hover / prefetch can NEVER trigger the loading overlay
        const markUserAction = () => {
            lastUserActionTime = performance.now();
        };

        window.addEventListener('pointerdown', markUserAction, true);
        window.addEventListener('submit', markUserAction, true);
        window.addEventListener('keydown', markUserAction, true);

        const removeStart = router.on('start', (event) => {
            const detail = (event as CustomEvent<{ visit?: { prefetch?: boolean } }>)?.detail;
            if (detail?.visit?.prefetch) {
                return;
            }

            // Only show if triggered by an actual user click/submit/keypress (within last 600ms)
            if (performance.now() - lastUserActionTime > 600) {
                return;
            }

            activeNavigation = true;
            if (navHideTimer) window.clearTimeout(navHideTimer);
            setMounted(true);
            requestAnimationFrame(() => {
                setVisible(true);
            });
        });

        const removeFinish = router.on('finish', () => {
            if (!activeNavigation) {
                return;
            }
            activeNavigation = false;
            setVisible(false);
            navHideTimer = window.setTimeout(() => {
                setMounted(false);
            }, 280);
        });

        return () => {
            window.clearTimeout(initialTimer);
            window.clearTimeout(unmountTimer);
            if (navHideTimer) window.clearTimeout(navHideTimer);
            window.removeEventListener('pointerdown', markUserAction, true);
            window.removeEventListener('submit', markUserAction, true);
            window.removeEventListener('keydown', markUserAction, true);
            removeStart();
            removeFinish();
        };
    }, []);

    if (!mounted) return null;

    return (
        <div
            aria-hidden={!visible}
            style={{
                willChange: 'opacity',
                transform: 'translate3d(0, 0, 0)',
            }}
            className={`pointer-events-none fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#071f38]/60 backdrop-blur-sm transition-opacity duration-300 ease-out ${
                visible ? 'opacity-100' : 'opacity-0'
            }`}
        >
            <div
                style={{
                    willChange: 'transform, opacity',
                    transform: visible
                        ? 'translate3d(0, 0, 0) scale(1)'
                        : 'translate3d(0, 4px, 0) scale(0.96)',
                }}
                className="relative flex flex-col items-center justify-center transition-transform duration-300 ease-out"
            >
                <div className="pointer-events-none absolute h-40 w-40 rounded-full bg-gradient-to-tr from-[#1d70b8]/45 via-[#f59e0b]/40 to-[#15803d]/45 blur-xl" />

                <div className="relative flex h-28 w-28 items-center justify-center">
                    <svg
                        className="absolute inset-0 h-full w-full animate-[digosSpin_0.9s_linear_infinite]"
                        style={{ willChange: 'transform', transformOrigin: 'center' }}
                        viewBox="0 0 120 120"
                    >
                        <defs>
                            <linearGradient id="digosGradOuter" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#1d70b8" />
                                <stop offset="50%" stopColor="#f59e0b" />
                                <stop offset="100%" stopColor="#15803d" />
                            </linearGradient>
                        </defs>
                        <circle
                            cx="60"
                            cy="60"
                            r="55"
                            fill="none"
                            stroke="rgba(255,255,255,0.14)"
                            strokeWidth="3.5"
                        />
                        <circle
                            cx="60"
                            cy="60"
                            r="55"
                            fill="none"
                            stroke="url(#digosGradOuter)"
                            strokeWidth="4"
                            strokeLinecap="round"
                            strokeDasharray="190 160"
                        />
                    </svg>

                    <svg
                        className="absolute inset-2 h-[calc(100%-16px)] w-[calc(100%-16px)] animate-[digosSpinReverse_1.3s_linear_infinite]"
                        style={{ willChange: 'transform', transformOrigin: 'center' }}
                        viewBox="0 0 100 100"
                    >
                        <circle
                            cx="50"
                            cy="50"
                            r="45"
                            fill="none"
                            stroke="#fbbf24"
                            strokeOpacity="0.7"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeDasharray="70 190"
                        />
                    </svg>

                    <div
                        style={{ willChange: 'transform' }}
                        className="relative h-19 w-19 overflow-hidden rounded-full border-2 border-[#f59e0b] bg-white p-0.5 shadow-2xl"
                    >
                        <img
                            src={DIGOS_SEAL_DATA_URI}
                            alt="Lungsod ng Digos Official Seal"
                            className="h-full w-full rounded-full object-contain"
                        />
                    </div>
                </div>

                <div className="mt-3 flex flex-col items-center text-center">
                    <span className="text-[11px] font-extrabold tracking-[0.22em] text-[#fde047] uppercase drop-shadow-xs">
                        Lungsod ng Digos
                    </span>
                </div>
            </div>

            <style>{`
                @keyframes digosSpin {
                    0% { transform: rotate3d(0, 0, 1, 0deg); }
                    100% { transform: rotate3d(0, 0, 1, 360deg); }
                }
                @keyframes digosSpinReverse {
                    0% { transform: rotate3d(0, 0, 1, 360deg); }
                    100% { transform: rotate3d(0, 0, 1, 0deg); }
                }
            `}</style>
        </div>
    );
}
