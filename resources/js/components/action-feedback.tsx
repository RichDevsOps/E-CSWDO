import React, { useEffect, useState } from 'react';
import {
    AlertCircle,
    AlertTriangle,
    CheckCircle2,
    Download,
    FileCheck2,
    FileText,
    HelpCircle,
    Info,
    KeyRound,
    LogOut,
    RotateCcw,
    Send,
    Trash2,
    UserPlus,
    UserX,
    X,
} from 'lucide-react';

export type FeedbackVariant = 'danger' | 'success' | 'warning' | 'primary';

export interface ConfirmOptions {
    title?: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    variant?: FeedbackVariant;
    icon?: React.ReactNode;
    successMessage?: string;
    onConfirm: () => void;
}

export interface ToastItem {
    id: number;
    message: string;
    variant: 'success' | 'danger' | 'warning' | 'info';
}

type ConfirmListener = (options: ConfirmOptions) => void;
type ToastListener = (
    message: string,
    variant: ToastItem['variant']
) => void;

let confirmListener: ConfirmListener | null = null;
let toastListener: ToastListener | null = null;

/**
 * Open a global "Are you sure?" confirmation dialog before executing a process.
 */
export function confirmAction(options: ConfirmOptions) {
    if (confirmListener) {
        confirmListener(options);
    } else {
        // Fallback if host is not mounted
        if (window.confirm(options.message)) {
            options.onConfirm();
        }
    }
}

/**
 * Display a floating feedback toast notification for completed actions.
 */
export function showFeedback(
    message: string,
    variant: ToastItem['variant'] = 'success'
) {
    if (toastListener) {
        toastListener(message, variant);
    }
}

export function ActionFeedbackHost({
    flashSuccess,
    flashError,
}: {
    flashSuccess?: string;
    flashError?: string;
}) {
    const [pendingConfirm, setPendingConfirm] =
        useState<ConfirmOptions | null>(null);
    const [toasts, setToasts] = useState<ToastItem[]>([]);

    const pushToast = (
        message: string,
        variant: ToastItem['variant'] = 'success'
    ) => {
        const id = Date.now() + Math.floor(Math.random() * 1000);
        setToasts((prev) => [...prev, { id, message, variant }]);
        window.setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 4200);
    };

    useEffect(() => {
        confirmListener = (options) => {
            setPendingConfirm(options);
        };
        toastListener = (message, variant) => {
            pushToast(message, variant);
        };
        return () => {
            confirmListener = null;
            toastListener = null;
        };
    }, []);

    useEffect(() => {
        if (flashSuccess) {
            pushToast(flashSuccess, 'success');
        }
    }, [flashSuccess]);

    useEffect(() => {
        if (flashError) {
            pushToast(flashError, 'danger');
        }
    }, [flashError]);

    const handleConfirm = () => {
        if (!pendingConfirm) return;
        const current = pendingConfirm;
        setPendingConfirm(null);
        current.onConfirm();
        if (current.successMessage) {
            pushToast(
                current.successMessage,
                current.variant === 'danger' ? 'info' : 'success'
            );
        }
    };

    const variant = pendingConfirm?.variant || 'primary';

    const getHeaderBadge = () => {
        // If an explicit icon was passed, display it with the appropriate variant backdrop
        if (pendingConfirm?.icon) {
            const badgeBg =
                variant === 'danger'
                    ? 'bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400'
                    : variant === 'warning'
                      ? 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400'
                      : variant === 'success'
                        ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400'
                        : 'bg-blue-100 text-[#1d70b8] dark:bg-sky-500/20 dark:text-sky-400';
            return (
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${badgeBg}`}>
                    {pendingConfirm.icon}
                </div>
            );
        }

        const text = `${pendingConfirm?.title || ''} ${pendingConfirm?.message || ''}`.toLowerCase();

        // 1. Logout: explicit LogOut icon (NEVER a trash can)
        if (text.includes('logout') || text.includes('log out')) {
            return (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
                    <LogOut className="h-5 w-5" />
                </div>
            );
        }

        // 2. Password Change
        if (text.includes('password')) {
            return (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[#1d70b8] dark:bg-sky-500/20 dark:text-sky-400">
                    <KeyRound className="h-5 w-5" />
                </div>
            );
        }

        // 3. User Deactivation
        if (text.includes('deactivate') || text.includes('suspend') || text.includes('block')) {
            return (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
                    <UserX className="h-5 w-5" />
                </div>
            );
        }

        // 4. User Registration or Add Member
        if (
            text.includes('register new') ||
            text.includes('register user') ||
            text.includes('add member') ||
            text.includes('new member')
        ) {
            return (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[#1d70b8] dark:bg-sky-500/20 dark:text-sky-400">
                    <UserPlus className="h-5 w-5" />
                </div>
            );
        }

        // 5. Delete / Remove / Soft Delete
        if (
            text.includes('delete') ||
            text.includes('trash') ||
            text.includes('remove') ||
            text.includes('clear all')
        ) {
            return (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
                    <Trash2 className="h-5 w-5" />
                </div>
            );
        }

        // 6. Restore / Retrieve
        if (text.includes('restore') || text.includes('retrieve')) {
            return (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[#1d70b8] dark:bg-sky-500/20 dark:text-sky-400">
                    <RotateCcw className="h-5 w-5" />
                </div>
            );
        }

        // 7. Approve / Endorse / Eligibility Passed
        if (
            text.includes('approve') ||
            text.includes('endorse') ||
            text.includes('passed') ||
            text.includes('qualify') ||
            text.includes('eligible')
        ) {
            return (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                    <CheckCircle2 className="h-5 w-5" />
                </div>
            );
        }

        // 8. Export / Download / CSV / Report
        if (
            text.includes('export') ||
            text.includes('download') ||
            text.includes('csv') ||
            text.includes('summary report')
        ) {
            return (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                    <Download className="h-5 w-5" />
                </div>
            );
        }

        // 9. Submit PR / Order / Form
        if (
            text.includes('submit') ||
            text.includes('send') ||
            text.includes('purchase request')
        ) {
            return (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[#1d70b8] dark:bg-sky-500/20 dark:text-sky-400">
                    <Send className="h-5 w-5" />
                </div>
            );
        }

        // Fallback by variant
        switch (variant) {
            case 'danger':
                return (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
                        <AlertCircle className="h-5 w-5" />
                    </div>
                );
            case 'warning':
                return (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400">
                        <AlertTriangle className="h-5 w-5" />
                    </div>
                );
            case 'success':
                return (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                        <CheckCircle2 className="h-5 w-5" />
                    </div>
                );
            default:
                return (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[#1d70b8] dark:bg-sky-500/20 dark:text-sky-400">
                        <HelpCircle className="h-5 w-5" />
                    </div>
                );
        }
    };

    const renderToastIcon = (toast: ToastItem) => {
        const text = toast.message.toLowerCase();
        if (text.includes('deleted') || text.includes('trash') || text.includes('removed')) {
            return <Trash2 className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />;
        }
        if (text.includes('restored') || text.includes('retrieved')) {
            return <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-[#1d70b8] dark:text-sky-400" />;
        }
        if (text.includes('logout') || text.includes('logged out') || text.includes('session')) {
            return <LogOut className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />;
        }
        if (text.includes('export') || text.includes('download') || text.includes('csv')) {
            return <Download className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />;
        }
        if (text.includes('password')) {
            return <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-[#1d70b8] dark:text-sky-400" />;
        }
        if (toast.variant === 'danger') {
            return <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />;
        }
        if (toast.variant === 'warning') {
            return <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />;
        }
        if (toast.variant === 'info') {
            return <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1d70b8] dark:text-sky-400" />;
        }
        return <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />;
    };

    const getConfirmBtnClass = () => {
        switch (variant) {
            case 'danger':
                return 'bg-rose-600 hover:bg-rose-700 text-white';
            case 'warning':
                return 'bg-amber-600 hover:bg-amber-700 text-white';
            case 'success':
                return 'bg-emerald-600 hover:bg-emerald-700 text-white';
            default:
                return 'bg-[#1d70b8] hover:bg-[#165a96] text-white';
        }
    };

    return (
        <>
            {/* Floating Feedback Toast Stack (Top Right) */}
            {toasts.length > 0 && (
                <div className="fixed top-16 right-6 z-[90] flex w-full max-w-sm flex-col gap-2.5 pointer-events-none">
                    {toasts.map((toast) => (
                        <div
                            key={toast.id}
                            className={`pointer-events-auto flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-semibold shadow-lg transition-all ${
                                toast.variant === 'danger'
                                    ? 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-500/40 dark:bg-[#2a121b] dark:text-rose-200'
                                    : toast.variant === 'warning'
                                      ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-[#2b2111] dark:text-amber-200'
                                      : toast.variant === 'info'
                                        ? 'border-blue-300 bg-blue-50 text-blue-800 dark:border-sky-500/40 dark:bg-[#0f2942] dark:text-sky-200'
                                        : 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-[#0d2b22] dark:text-emerald-200'
                            }`}
                        >
                            <div className="flex items-start gap-2.5">
                                {renderToastIcon(toast)}
                                <span className="leading-relaxed">
                                    {toast.message}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() =>
                                    setToasts((prev) =>
                                        prev.filter((t) => t.id !== toast.id)
                                    )
                                }
                                className="rounded-md p-0.5 opacity-70 transition hover:opacity-100"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Global "Are You Sure?" Confirmation Modal */}
            {pendingConfirm && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]">
                    <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0c243d]">
                        <div className="flex items-start gap-4 p-5">
                            {getHeaderBadge()}
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                                        {pendingConfirm.title ||
                                            (variant === 'danger'
                                                ? 'Confirm Delete / Action'
                                                : 'Confirm Action')}
                                    </h3>
                                    <button
                                        type="button"
                                        onClick={() => setPendingConfirm(null)}
                                        className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                </div>
                                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                    {pendingConfirm.message}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/80 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900/40">
                            <button
                                type="button"
                                onClick={() => setPendingConfirm(null)}
                                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                            >
                                {pendingConfirm.cancelText || 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirm}
                                className={`rounded-lg px-4 py-2 text-xs font-extrabold shadow-xs transition ${getConfirmBtnClass()}`}
                            >
                                {pendingConfirm.confirmText ||
                                    (variant === 'danger'
                                        ? 'Yes, Confirm'
                                        : 'Yes, Proceed')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

