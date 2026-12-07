import React, { useEffect, useRef, useState } from 'react';
import { MoreVertical } from 'lucide-react';
import { confirmAction, showFeedback } from '@/components/action-feedback';

export interface RowActionItem {
    label: string;
    icon?: React.ReactNode;
    onClick: () => void;
    variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
    confirmTitle?: string;
    confirmMessage?: string;
    confirmText?: string;
    successMessage?: string;
    skipConfirm?: boolean;
}

function shouldPromptConfirmation(action: RowActionItem): boolean {
    if (action.skipConfirm) return false;
    if (action.confirmMessage) return true;
    if (
        action.variant === 'danger' ||
        action.variant === 'success' ||
        action.variant === 'warning'
    ) {
        return true;
    }
    const lower = action.label.toLowerCase();
    return (
        lower.includes('delete') ||
        lower.includes('remove') ||
        lower.includes('deactivate') ||
        lower.includes('activate') ||
        lower.includes('approve') ||
        lower.includes('endorse') ||
        lower.includes('mark ') ||
        lower.includes('save') ||
        lower.includes('issue') ||
        lower.includes('reset') ||
        lower.includes('override') ||
        lower.includes('disqualif') ||
        lower.includes('eligible') ||
        lower.includes('complete')
    );
}

export function RowActionsMenu({ actions }: { actions: RowActionItem[] }) {
    const [open, setOpen] = useState(false);
    const [menuPos, setMenuPos] = useState<{ top: number; left: number }>({
        top: 0,
        left: 0,
    });
    const btnRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    const toggleMenu = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!open && btnRef.current) {
            const rect = btnRef.current.getBoundingClientRect();
            const menuWidth = 192;
            const estimatedHeight = actions.length * 40 + 16;
            const spaceBelow = window.innerHeight - rect.bottom;
            const top =
                spaceBelow < estimatedHeight
                    ? Math.max(8, rect.top - estimatedHeight - 4)
                    : rect.bottom + 4;
            const left = Math.max(8, rect.right - menuWidth);
            setMenuPos({ top, left });
        }
        setOpen((prev) => !prev);
    };

    useEffect(() => {
        if (!open) return;

        const handleOutside = (e: MouseEvent) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(e.target as Node) &&
                btnRef.current &&
                !btnRef.current.contains(e.target as Node)
            ) {
                setOpen(false);
            }
        };

        const handleScrollOrResize = () => setOpen(false);

        window.addEventListener('mousedown', handleOutside);
        window.addEventListener('scroll', handleScrollOrResize, true);
        window.addEventListener('resize', handleScrollOrResize);
        return () => {
            window.removeEventListener('mousedown', handleOutside);
            window.removeEventListener('scroll', handleScrollOrResize, true);
            window.removeEventListener('resize', handleScrollOrResize);
        };
    }, [open]);

    const getVariantClass = (variant: RowActionItem['variant'] = 'default') => {
        switch (variant) {
            case 'primary':
                return 'text-[#1d70b8] hover:bg-blue-50 dark:text-sky-400 dark:hover:bg-sky-500/15';
            case 'success':
                return 'text-[#15803d] hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/15';
            case 'warning':
                return 'text-amber-700 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-500/15';
            case 'danger':
                return 'text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15';
            default:
                return 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800';
        }
    };

    const handleActionClick = (action: RowActionItem) => {
        setOpen(false);

        if (shouldPromptConfirmation(action)) {
            const isDelete =
                action.variant === 'danger' ||
                action.label.toLowerCase().includes('delete') ||
                action.label.toLowerCase().includes('remove');

            confirmAction({
                title:
                    action.confirmTitle ||
                    (isDelete ? `Confirm ${action.label}` : `Confirm ${action.label}`),
                message:
                    action.confirmMessage ||
                    `Are you sure you want to ${action.label.toLowerCase()}?${
                        isDelete ? ' This action cannot be undone.' : ''
                    }`,
                confirmText:
                    action.confirmText ||
                    (isDelete ? `Yes, ${action.label}` : `Yes, ${action.label}`),
                variant:
                    action.variant === 'danger'
                        ? 'danger'
                        : action.variant === 'warning'
                          ? 'warning'
                          : action.variant === 'success'
                            ? 'success'
                            : 'primary',
                icon: action.icon,
                successMessage:
                    action.successMessage ??
                    `${action.label} processed successfully.`,
                onConfirm: () => {
                    action.onClick();
                },
            });
        } else {
            action.onClick();
            if (action.successMessage) {
                showFeedback(action.successMessage, 'info');
            }
        }
    };

    return (
        <div className="inline-block text-left">
            <button
                ref={btnRef}
                type="button"
                onClick={toggleMenu}
                title="More actions"
                aria-label="More actions"
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-all duration-150 ${
                    open
                        ? 'border-[#1d70b8] bg-[#1d70b8] text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
            >
                <MoreVertical className="h-4 w-4" />
            </button>

            {open && (
                <div
                    ref={menuRef}
                    style={{ top: menuPos.top, left: menuPos.left }}
                    className="fixed z-50 w-48 origin-top-right rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl ring-1 ring-black/5 dark:border-slate-700 dark:bg-[#0c243d]"
                >
                    {actions.map((action, idx) => (
                        <button
                            key={idx}
                            type="button"
                            onClick={() => handleActionClick(action)}
                            className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors ${getVariantClass(
                                action.variant
                            )}`}
                        >
                            {action.icon && (
                                <span className="shrink-0">{action.icon}</span>
                            )}
                            <span className="truncate">{action.label}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
