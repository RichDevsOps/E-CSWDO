import React, { useEffect, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    BarChart3,
    BrainCircuit,
    CheckCircle2,
    ChevronDown,
    ClipboardCheck,
    FileSpreadsheet,
    FileText,
    FolderOpen,
    KeyRound,
    LogOut,
    Menu,
    Package,
    Plus,
    ShieldCheck,
    ShoppingCart,
    Truck,
    UserPlus,
    Users,
} from 'lucide-react';
import {
    bidderSubmissions,
    index as preScreenerIndex,
} from '@/actions/App/Http/Controllers/BacPreScreenerController';
import { logout as portalLogout } from '@/actions/App/Http/Controllers/PortalAuthController';
import {
    abstractDashboard,
    changePasswordPage,
    commonItems,
    createPr,
    createUser,
    dashboard,
    iarDashboard,
    icsParDashboard,
    listPr,
    poReady,
    prSummary,
    rfqDashboard,
    risDashboard,
    suppliersList,
    usersList,
} from '@/actions/App/Http/Controllers/ProcurementController';
import {
    ActionFeedbackHost,
    confirmAction,
} from '@/components/action-feedback';
import ThemeToggle from '@/components/theme-toggle';
import { useAppearance } from '@/hooks/use-appearance';
import { DIGOS_SEAL_DATA_URI } from '@/lib/digos-seal-data';
import { home } from '@/routes';
import type { BreadcrumbItem } from '@/types';

interface AuthUser {
    id: number;
    name: string;
    email: string;
    role?: string;
    department?: string;
    company_name?: string;
    tin_number?: string;
}

export default function AppLayout({
    children,
}: {
    breadcrumbs?: BreadcrumbItem[];
    children: React.ReactNode;
}) {
    const page = usePage<{
        auth?: { user?: AuthUser };
        flash?: { success?: string; error?: string };
    }>();

    const user = page.props.auth?.user ?? {
        id: 1,
        name: 'Howard Tresplacios',
        email: 'howard@egovdigos.com',
        role: 'Super Admin',
        department: "CITY MAYOR'S OFFICE",
    };

    const currentUrl = page.url || '/dashboard';
    const flashSuccess = page.props.flash?.success;
    const flashError = page.props.flash?.error;

    const [isMinimized, setIsMinimized] = useState<boolean>(() => {
        if (typeof window !== 'undefined') {
            return window.localStorage.getItem('digos_sidebar_minimized') === '1';
        }
        return false;
    });

    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.localStorage.setItem(
                'digos_sidebar_minimized',
                isMinimized ? '1' : '0'
            );
        }
    }, [isMinimized]);

    const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({
        suppliers: currentUrl.startsWith('/suppliers'),
        abstract: currentUrl.startsWith('/abstract'),
        po:
            currentUrl.startsWith('/po') ||
            currentUrl.startsWith('/ris') ||
            currentUrl.startsWith('/icspar'),
        iar: currentUrl.startsWith('/iar'),
    });

    const toggleMenu = (key: string) => {
        if (isMinimized) {
            setIsMinimized(false);
            setOpenMenus((prev) => ({ ...prev, [key]: true }));
            return;
        }
        setOpenMenus((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const isActive = (href: string) => {
        if (href === '/dashboard') return currentUrl === '/dashboard';
        return currentUrl.startsWith(href);
    };

    const handleLogout = () => {
        confirmAction({
            title: 'Confirm Logout',
            message:
                'Are you sure you want to log out of your Digos City LGU Procurement session?',
            confirmText: 'Yes, Log Out',
            variant: 'danger',
            icon: <LogOut className="h-5 w-5" />,
            onConfirm: () => {
                router.post(portalLogout.url());
            },
        });
    };

    const isBidder = user.role === 'Bidder';
    const { resolvedAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    // Fixed icon rail (48px) so icons stay perfectly still while sidebar width & text opacity animate smoothly at 120fps
    const navItemClass = (active: boolean) =>
        `group relative flex h-10 w-full items-center overflow-hidden rounded-xl text-[13px] font-semibold whitespace-nowrap transition-colors duration-150 ${
            active
                ? 'bg-[#1d70b8] text-white shadow-xs'
                : 'text-sky-100/80 hover:bg-white/10 hover:text-white'
        }`;

    const labelClass = `flex flex-1 items-center justify-between pr-3.5 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isMinimized
            ? 'pointer-events-none -translate-x-2 opacity-0'
            : 'translate-x-0 opacity-100'
    }`;

    const subMenuContainerClass = (open: boolean) =>
        `grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            !isMinimized && open
                ? 'grid-rows-[1fr] opacity-100'
                : 'grid-rows-[0fr] opacity-0'
        }`;

    const subNavItemClass = (active: boolean) =>
        `flex items-center gap-2.5 rounded-lg px-3 py-2 text-[12px] font-medium whitespace-nowrap transition-colors duration-150 ${
            active
                ? 'bg-[#1d70b8]/30 font-bold text-[#fde047]'
                : 'text-sky-100/70 hover:bg-white/8 hover:text-white'
        }`;

    return (
        <div
            className={`flex min-h-screen font-sans ${
                isDark
                    ? 'bg-[#07192d] text-slate-100'
                    : 'bg-[#f1f5f9] text-slate-900'
            }`}
        >
            {/* GPU Accelerated Fixed Left Sidebar for 120fps Transitions */}
            <aside
                style={{
                    width: isMinimized ? 72 : 256,
                    transform: 'translateZ(0)',
                    backfaceVisibility: 'hidden',
                }}
                className="fixed inset-y-0 left-0 z-40 flex flex-col overflow-hidden border-r border-white/10 bg-[#0b2b4c] text-white shadow-xl select-none transition-[width] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[width]"
            >
                {/* Header: Circular Digos City Official Seal logo + "LGU Procurement" beside the logo */}
                <div className="flex h-16 shrink-0 items-center border-b border-white/10 bg-[#08223d] px-3">
                    <Link
                        href={home.url()}
                        title="Digos City LGU Procurement"
                        className="flex w-full items-center overflow-hidden"
                    >
                        <div className="flex w-12 shrink-0 items-center justify-center">
                            <div className="h-10 w-10 overflow-hidden rounded-full border-2 border-[#f59e0b] bg-white p-0.5 shadow-sm">
                                <img
                                    src={DIGOS_SEAL_DATA_URI}
                                    alt="Digos City Official Seal"
                                    className="h-full w-full rounded-full object-contain"
                                />
                            </div>
                        </div>
                        <div
                            className={`flex flex-col justify-center overflow-hidden pl-2 whitespace-nowrap transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                                isMinimized
                                    ? 'pointer-events-none -translate-x-2 opacity-0'
                                    : 'translate-x-0 opacity-100'
                            }`}
                        >
                            <span className="text-[14px] leading-tight font-extrabold tracking-tight text-white">
                                LGU Procurement
                            </span>
                            <span className="mt-0.5 text-[9.5px] font-bold tracking-[0.14em] text-[#fde047] uppercase">
                                Lungsod ng Digos
                            </span>
                        </div>
                    </Link>
                </div>

                {/* Navigation List (Fixed 48px Icon Rail so icons never jump) */}
                <nav className="digos-sidebar-scroll flex-1 space-y-1 overflow-y-auto overflow-x-hidden px-3 py-3.5">
                    {!isBidder && (
                        <>
                            <Link
                                href={dashboard.url()}
                                title="Dashboard"
                                className={navItemClass(isActive('/dashboard'))}
                            >
                                <span className="flex h-10 w-12 shrink-0 items-center justify-center">
                                    <BarChart3 className="h-4 w-4 text-[#38bdf8]" />
                                </span>
                                <span className={labelClass}>
                                    <span className="truncate">Dashboard</span>
                                </span>
                            </Link>

                            <Link
                                href={createPr.url()}
                                title="+ New PR"
                                className={navItemClass(isActive('/pr/create'))}
                            >
                                <span className="flex h-10 w-12 shrink-0 items-center justify-center">
                                    <Plus className="h-4 w-4 text-[#fde047]" />
                                </span>
                                <span className={labelClass}>
                                    <span className="truncate">+ New PR</span>
                                </span>
                            </Link>

                            <Link
                                href={listPr.url()}
                                title="View PRs"
                                className={navItemClass(isActive('/pr/list'))}
                            >
                                <span className="flex h-10 w-12 shrink-0 items-center justify-center">
                                    <FolderOpen className="h-4 w-4 text-[#fbbf24]" />
                                </span>
                                <span className={labelClass}>
                                    <span className="truncate">View PRs</span>
                                </span>
                            </Link>

                            <Link
                                href={commonItems.url()}
                                title="Common Items"
                                className={navItemClass(
                                    isActive('/pr/common-items')
                                )}
                            >
                                <span className="flex h-10 w-12 shrink-0 items-center justify-center">
                                    <Package className="h-4 w-4 text-[#4ade80]" />
                                </span>
                                <span className={labelClass}>
                                    <span className="truncate">Common Items</span>
                                </span>
                            </Link>

                            <Link
                                href={rfqDashboard.url()}
                                title="RFQ Dashboard"
                                className={navItemClass(isActive('/rfq'))}
                            >
                                <span className="flex h-10 w-12 shrink-0 items-center justify-center">
                                    <FileText className="h-4 w-4 text-[#38bdf8]" />
                                </span>
                                <span className={labelClass}>
                                    <span className="truncate">RFQ Dashboard</span>
                                </span>
                            </Link>
                        </>
                    )}

                    {/* BAC Pre-Screener (ML) */}
                    <Link
                        href={preScreenerIndex.url()}
                        title="BAC Pre-Screener (ML)"
                        className={navItemClass(isActive('/bac-pre-screener'))}
                    >
                        <span className="flex h-10 w-12 shrink-0 items-center justify-center">
                            <BrainCircuit className="h-4 w-4 text-[#fde047]" />
                        </span>
                        <span className={labelClass}>
                            <span className="truncate">BAC Pre-Screener</span>
                            <span className="ml-2 rounded-md bg-[#f59e0b] px-1.5 py-0.5 text-[9px] font-extrabold text-slate-950 uppercase">
                                ML
                            </span>
                        </span>
                    </Link>

                    {/* Suppliers Collapsible */}
                    <div>
                        <button
                            type="button"
                            title="Suppliers"
                            onClick={() => toggleMenu('suppliers')}
                            className="flex h-10 w-full items-center overflow-hidden rounded-xl text-left text-[13px] font-semibold whitespace-nowrap text-sky-100/80 transition-colors duration-150 hover:bg-white/10 hover:text-white"
                        >
                            <span className="flex h-10 w-12 shrink-0 items-center justify-center">
                                <Truck className="h-4 w-4 text-[#fbbf24]" />
                            </span>
                            <span className={labelClass}>
                                <span className="truncate">Suppliers</span>
                                <ChevronDown
                                    className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                                        openMenus.suppliers
                                            ? 'rotate-180 text-[#fde047]'
                                            : ''
                                    }`}
                                />
                            </span>
                        </button>
                        <div className={subMenuContainerClass(openMenus.suppliers)}>
                            <div className="overflow-hidden">
                                <div className="mt-1 ml-6 space-y-1 border-l border-white/15 pl-3">
                                    {!isBidder && (
                                        <Link
                                            href={suppliersList.url()}
                                            className={subNavItemClass(
                                                isActive('/suppliers/list')
                                            )}
                                        >
                                            View Suppliers
                                        </Link>
                                    )}
                                    <Link
                                        href={bidderSubmissions.url()}
                                        className={subNavItemClass(
                                            isActive('/suppliers/submissions')
                                        )}
                                    >
                                        Bidder Submissions
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>

                    {!isBidder && (
                        <>
                            {/* Abstract of Quotation Collapsible */}
                            <div>
                                <button
                                    type="button"
                                    title="Abstract of Quotation"
                                    onClick={() => toggleMenu('abstract')}
                                    className="flex h-10 w-full items-center overflow-hidden rounded-xl text-left text-[13px] font-semibold whitespace-nowrap text-sky-100/80 transition-colors duration-150 hover:bg-white/10 hover:text-white"
                                >
                                    <span className="flex h-10 w-12 shrink-0 items-center justify-center">
                                        <FileSpreadsheet className="h-4 w-4 text-[#4ade80]" />
                                    </span>
                                    <span className={labelClass}>
                                        <span className="truncate">
                                            Abstract of Quotation
                                        </span>
                                        <ChevronDown
                                            className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                                                openMenus.abstract
                                                    ? 'rotate-180 text-[#fde047]'
                                                    : ''
                                            }`}
                                        />
                                    </span>
                                </button>
                                <div className={subMenuContainerClass(openMenus.abstract)}>
                                    <div className="overflow-hidden">
                                        <div className="mt-1 ml-6 space-y-1 border-l border-white/15 pl-3">
                                            <Link
                                                href={abstractDashboard.url({
                                                    query: { section: 'ready' },
                                                })}
                                                className={subNavItemClass(
                                                    isActive('/abstract')
                                                )}
                                            >
                                                Ready for Abstract
                                            </Link>
                                            <Link
                                                href={abstractDashboard.url({
                                                    query: { section: 'completed' },
                                                })}
                                                className={subNavItemClass(false)}
                                            >
                                                Completed Abstract
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Purchase Orders Collapsible */}
                            <div>
                                <button
                                    type="button"
                                    title="Purchase Orders"
                                    onClick={() => toggleMenu('po')}
                                    className="flex h-10 w-full items-center overflow-hidden rounded-xl text-left text-[13px] font-semibold whitespace-nowrap text-sky-100/80 transition-colors duration-150 hover:bg-white/10 hover:text-white"
                                >
                                    <span className="flex h-10 w-12 shrink-0 items-center justify-center">
                                        <ShoppingCart className="h-4 w-4 text-[#38bdf8]" />
                                    </span>
                                    <span className={labelClass}>
                                        <span className="truncate">
                                            Purchase Orders
                                        </span>
                                        <ChevronDown
                                            className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                                                openMenus.po
                                                    ? 'rotate-180 text-[#fde047]'
                                                    : ''
                                            }`}
                                        />
                                    </span>
                                </button>
                                <div className={subMenuContainerClass(openMenus.po)}>
                                    <div className="overflow-hidden">
                                        <div className="mt-1 ml-6 space-y-1 border-l border-white/15 pl-3">
                                            <Link
                                                href={poReady.url()}
                                                className={subNavItemClass(
                                                    isActive('/po/ready')
                                                )}
                                            >
                                                Endorsed for PO
                                            </Link>
                                            <Link
                                                href={risDashboard.url()}
                                                className={subNavItemClass(
                                                    isActive('/ris/dashboard')
                                                )}
                                            >
                                                RIS Dashboard
                                            </Link>
                                            <Link
                                                href={icsParDashboard.url()}
                                                className={subNavItemClass(
                                                    isActive('/icspar/dashboard')
                                                )}
                                            >
                                                ICS / PAR Dashboard
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Inspection Report Collapsible */}
                            <div>
                                <button
                                    type="button"
                                    title="Inspection Report"
                                    onClick={() => toggleMenu('iar')}
                                    className="flex h-10 w-full items-center overflow-hidden rounded-xl text-left text-[13px] font-semibold whitespace-nowrap text-sky-100/80 transition-colors duration-150 hover:bg-white/10 hover:text-white"
                                >
                                    <span className="flex h-10 w-12 shrink-0 items-center justify-center">
                                        <ClipboardCheck className="h-4 w-4 text-[#4ade80]" />
                                    </span>
                                    <span className={labelClass}>
                                        <span className="truncate">
                                            Inspection Report
                                        </span>
                                        <ChevronDown
                                            className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                                                openMenus.iar
                                                    ? 'rotate-180 text-[#fde047]'
                                                    : ''
                                            }`}
                                        />
                                    </span>
                                </button>
                                <div className={subMenuContainerClass(openMenus.iar)}>
                                    <div className="overflow-hidden">
                                        <div className="mt-1 ml-6 space-y-1 border-l border-white/15 pl-3">
                                            <Link
                                                href={iarDashboard.url()}
                                                className={subNavItemClass(
                                                    isActive('/iar/dashboard')
                                                )}
                                            >
                                                IAR Dashboard
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Divider Line */}
                            <div className="my-2.5 border-t border-white/10" />

                            <Link
                                href={usersList.url()}
                                title="User Management"
                                className={navItemClass(isActive('/admin/users'))}
                            >
                                <span className="flex h-10 w-12 shrink-0 items-center justify-center">
                                    <Users className="h-4 w-4 text-[#38bdf8]" />
                                </span>
                                <span className={labelClass}>
                                    <span className="truncate">
                                        User Management
                                    </span>
                                </span>
                            </Link>

                            <Link
                                href={createUser.url()}
                                title="+ Register New User"
                                className={navItemClass(
                                    isActive('/admin/user/new')
                                )}
                            >
                                <span className="flex h-10 w-12 shrink-0 items-center justify-center">
                                    <UserPlus className="h-4 w-4 text-[#4ade80]" />
                                </span>
                                <span className={labelClass}>
                                    <span className="truncate">
                                        + Register New User
                                    </span>
                                </span>
                            </Link>

                            <Link
                                href={prSummary.url()}
                                title="PR Summary"
                                className={navItemClass(
                                    isActive('/pr/dashboard')
                                )}
                            >
                                <span className="flex h-10 w-12 shrink-0 items-center justify-center">
                                    <FileSpreadsheet className="h-4 w-4 text-[#fde047]" />
                                </span>
                                <span className={labelClass}>
                                    <span className="truncate">PR Summary</span>
                                </span>
                            </Link>
                        </>
                    )}

                    {/* Divider Line */}
                    <div className="my-2.5 border-t border-white/10" />

                    <Link
                        href={changePasswordPage.url()}
                        title="Change Password"
                        className={navItemClass(isActive('/change-password'))}
                    >
                        <span className="flex h-10 w-12 shrink-0 items-center justify-center">
                            <KeyRound className="h-4 w-4 text-[#fde047]" />
                        </span>
                        <span className={labelClass}>
                            <span className="truncate">Change Password</span>
                        </span>
                    </Link>

                    <button
                        type="button"
                        title="Logout"
                        onClick={handleLogout}
                        className="flex h-10 w-full items-center overflow-hidden rounded-xl text-[13px] font-semibold whitespace-nowrap text-rose-200 transition-colors duration-150 hover:bg-rose-500/20 hover:text-white"
                    >
                        <span className="flex h-10 w-12 shrink-0 items-center justify-center">
                            <LogOut className="h-4 w-4 text-rose-400" />
                        </span>
                        <span className={labelClass}>
                            <span>Logout</span>
                        </span>
                    </button>
                </nav>

                {/* Sidebar Footer: Logged-in user full name, role badge, and department */}
                <div className="border-t border-white/10 bg-[#08223d] px-3 py-3 text-center">
                    {isMinimized ? (
                        <div
                            title={`${user.name} (${user.role || 'Super Admin'})`}
                            className="mx-auto flex h-9 w-9 items-center justify-center rounded-full border border-[#f59e0b]/60 bg-[#1d70b8] text-xs font-extrabold text-white"
                        >
                            {user.name.charAt(0).toUpperCase()}
                        </div>
                    ) : (
                        <div className="overflow-hidden whitespace-nowrap">
                            <div className="truncate text-[13px] font-extrabold text-white">
                                {user.name}
                            </div>
                            <div className="mt-0.5 truncate text-[10px] font-bold tracking-wider text-sky-200/80 uppercase">
                                {user.department || "CITY MAYOR'S OFFICE"}
                            </div>
                            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#f59e0b]/50 bg-[#f59e0b]/20 px-3 py-0.5 text-[10px] font-extrabold text-[#fde047]">
                                <ShieldCheck className="h-3 w-3 text-[#fde047]" />
                                {user.role || 'Super Admin'}
                            </div>
                        </div>
                    )}
                </div>
            </aside>

            {/* Lightweight Flex Spacer matching Sidebar Width for 120fps Layout Sync */}
            <div
                style={{
                    width: isMinimized ? 72 : 256,
                    transform: 'translateZ(0)',
                    backfaceVisibility: 'hidden',
                }}
                className="shrink-0 transition-[width] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[width]"
            />

            {/* Main Content Area (No backdrop-blur or margin-left layout thrashing) */}
            <div className="flex min-h-screen min-w-0 flex-1 flex-col">
                {/* Top Header Bar with 3-Line Burger Menu Toggle */}
                <header
                    className={`sticky top-0 z-30 flex items-center justify-between border-b px-6 py-3.5 ${
                        isDark
                            ? 'border-white/10 bg-[#082238] text-slate-100 shadow-md'
                            : 'border-slate-200 bg-white text-slate-800 shadow-2xs'
                    }`}
                >
                    <div className="flex items-center gap-3">
                        {/* 3-Lines Burger Icon Button to Minimize / Expand Sidebar */}
                        <button
                            type="button"
                            onClick={() => setIsMinimized((prev) => !prev)}
                            title={
                                isMinimized
                                    ? 'Expand Sidebar'
                                    : 'Minimize Sidebar'
                            }
                            aria-label={
                                isMinimized
                                    ? 'Expand Sidebar'
                                    : 'Minimize Sidebar'
                            }
                            className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition-transform duration-150 active:scale-95 ${
                                isDark
                                    ? 'border-white/15 bg-white/5 text-white hover:bg-white/15'
                                    : 'border-slate-200 bg-slate-100 text-[#0b2b4c] hover:bg-slate-200'
                            }`}
                        >
                            <Menu className="h-5 w-5" />
                        </button>

                        <div className="flex flex-wrap items-center gap-2 text-sm">
                            <span
                                className={
                                    isDark ? 'text-slate-300' : 'text-slate-600'
                                }
                            >
                                Welcome,{' '}
                                <strong
                                    className={`font-extrabold ${
                                        isDark ? 'text-white' : 'text-[#0b2545]'
                                    }`}
                                >
                                    {user.name}
                                </strong>
                            </span>
                            <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                                    isDark
                                        ? 'border-[#f59e0b]/40 bg-[#f59e0b]/15 text-[#fde047]'
                                        : 'border-[#1d70b8]/25 bg-[#1d70b8]/10 text-[#1d70b8]'
                                }`}
                            >
                                <ShieldCheck className="h-3 w-3" />
                                {user.role || 'Super Admin'}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <span
                            className={`hidden rounded-lg border px-3 py-1 text-[11px] font-bold tracking-wider uppercase sm:inline-block ${
                                isDark
                                    ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                                    : 'border-[#15803d]/25 bg-[#15803d]/10 text-[#15803d]'
                            }`}
                        >
                            {user.department || "CITY MAYOR'S OFFICE"}
                        </span>
                        <ThemeToggle />
                    </div>
                </header>

                {/* Flash Feedback Banner */}
                {flashSuccess && (
                    <div className="mx-6 mt-4 flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                        <span>{flashSuccess}</span>
                    </div>
                )}
                {flashError && (
                    <div className="mx-6 mt-4 flex items-center gap-2 rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-xs font-bold text-red-700 dark:text-red-300">
                        <span>{flashError}</span>
                    </div>
                )}

                {/* Global Confirmation Dialog & Toast Notifications */}
                <ActionFeedbackHost
                    flashSuccess={flashSuccess}
                    flashError={flashError}
                />

                {/* Page Container */}
                <main className="lgu-app-main flex-1 p-6">{children}</main>
            </div>
        </div>
    );
}
