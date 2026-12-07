import { Head } from '@inertiajs/react';
import { Clock, FileText, Users } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';

interface DeptRow {
    dept: string;
    count: number;
    amount: number;
}

interface DashboardProps {
    kpis?: {
        totalPrs: number;
        pendingPrs: number;
        registeredSuppliers: number;
        totalAbcAmount?: number;
    };
    departmentChart?: DeptRow[];
}

interface DonutSlice {
    label: string;
    value: number;
    display: string;
    color: string;
}

function CleanDonutChart({
    slices,
    centerLabel,
    centerValue,
    animate = true,
}: {
    slices: DonutSlice[];
    centerLabel: string;
    centerValue: string;
    animate?: boolean;
}) {
    const [hovered, setHovered] = useState<number | null>(null);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        if (!animate) {
            setProgress(1);
            return;
        }
        const timer = setTimeout(() => {
            setProgress(1);
        }, 80);
        return () => clearTimeout(timer);
    }, [animate]);

    const total = useMemo(
        () => Math.max(1, slices.reduce((acc, s) => acc + s.value, 0)),
        [slices],
    );

    const size = 164;
    const strokeWidth = 24;
    const center = size / 2;
    const radius = center - strokeWidth;
    const circumference = 2 * Math.PI * radius;

    let cumulative = 0;
    const active = hovered !== null ? slices[hovered] : null;

    return (
        <div className="flex flex-col items-center">
            <div className="relative" style={{ width: size, height: size }}>
                <svg width={size} height={size} className="-rotate-90 transform">
                    <circle
                        cx={center}
                        cy={center}
                        r={radius}
                        fill="transparent"
                        stroke="#f1f5f9"
                        strokeWidth={strokeWidth}
                    />
                    {slices.map((slice, idx) => {
                        const frac = (slice.value / total) * progress;
                        const dash = Math.max(0, frac * circumference - 2);
                        const offset = -cumulative * circumference;
                        cumulative += frac;

                        return (
                            <circle
                                key={slice.label}
                                cx={center}
                                cy={center}
                                r={radius}
                                fill="transparent"
                                stroke={slice.color}
                                strokeWidth={
                                    hovered === idx ? strokeWidth + 3 : strokeWidth
                                }
                                strokeDasharray={`${dash} ${circumference}`}
                                strokeDashoffset={offset}
                                style={{
                                    transition:
                                        'stroke-dasharray 1000ms cubic-bezier(0.16, 1, 0.3, 1), stroke-dashoffset 1000ms cubic-bezier(0.16, 1, 0.3, 1), stroke-width 150ms',
                                }}
                                className="cursor-pointer"
                                onMouseEnter={() => setHovered(idx)}
                                onMouseLeave={() => setHovered(null)}
                            />
                        );
                    })}
                </svg>

                <div
                    style={{
                        transform: `scale(${progress === 0 ? 0.85 : 1})`,
                        opacity: progress,
                        transition:
                            'transform 700ms cubic-bezier(0.16, 1, 0.3, 1), opacity 500ms ease-out',
                    }}
                    className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-3 text-center"
                >
                    <span className="max-w-[92px] truncate text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                        {active ? active.label : centerLabel}
                    </span>
                    <span className="mt-0.5 text-lg font-extrabold text-slate-900">
                        {active ? active.display : centerValue}
                    </span>
                    {active && (
                        <span className="text-[10px] font-semibold text-slate-500">
                            {((active.value / total) * 100).toFixed(1)}%
                        </span>
                    )}
                </div>
            </div>

            <div className="mt-4 w-full space-y-1.5">
                {slices.map((slice, idx) => {
                    const pct = ((slice.value / total) * 100).toFixed(1);
                    return (
                        <div
                            key={slice.label}
                            onMouseEnter={() => setHovered(idx)}
                            onMouseLeave={() => setHovered(null)}
                            style={{
                                opacity: progress,
                                transform: `translateY(${progress === 0 ? 8 : 0}px)`,
                                transition: `opacity 600ms ease-out ${idx * 60 + 200}ms, transform 600ms cubic-bezier(0.16, 1, 0.3, 1) ${idx * 60 + 200}ms`,
                            }}
                            className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                                hovered === idx
                                    ? 'bg-slate-100 font-semibold'
                                    : 'hover:bg-slate-50'
                            }`}
                        >
                            <div className="flex min-w-0 items-center gap-2 pr-2">
                                <span
                                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                                    style={{ backgroundColor: slice.color }}
                                />
                                <span className="truncate font-medium text-slate-700">
                                    {slice.label}
                                </span>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                                <span className="font-bold text-slate-900">
                                    {slice.display}
                                </span>
                                <span className="w-11 text-right font-mono text-[11px] text-slate-400">
                                    {pct}%
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

const MONTHLY_PR_DATA = [
    { month: 'Jan', count: 310 },
    { month: 'Feb', count: 345 },
    { month: 'Mar', count: 410 },
    { month: 'Apr', count: 380 },
    { month: 'May', count: 435 },
    { month: 'Jun', count: 460 },
    { month: 'Jul', count: 425 },
    { month: 'Aug', count: 440 },
    { month: 'Sep', count: 415 },
    { month: 'Oct', count: 405 },
    { month: 'Nov', count: 375 },
];

export default function Dashboard({
    kpis = {
        totalPrs: 4400,
        pendingPrs: 859,
        registeredSuppliers: 165,
    },
    departmentChart = [],
}: DashboardProps) {
    const [hoveredDept, setHoveredDept] = useState<DeptRow | null>(null);
    const [hoveredMonth, setHoveredMonth] = useState<{
        month: string;
        count: number;
    } | null>(null);
    const [chartMounted, setChartMounted] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setChartMounted(true);
        }, 100);
        return () => clearTimeout(timer);
    }, []);

    const yTicks = [1400, 1200, 1000, 800, 600, 400, 200, 0];
    const maxY = 1400;

    const statusSlices: DonutSlice[] = [
        {
            label: 'Completed PO',
            value: 2145,
            display: '2,145',
            color: '#15803d',
        },
        {
            label: 'Pending Approval',
            value: 859,
            display: '859',
            color: '#f59e0b',
        },
        {
            label: 'Awaiting Quotations',
            value: 640,
            display: '640',
            color: '#1d70b8',
        },
        {
            label: 'Ready for Abstract',
            value: 412,
            display: '412',
            color: '#0284c7',
        },
        {
            label: 'Endorsed for PO',
            value: 344,
            display: '344',
            color: '#0b2b4c',
        },
    ];

    const categorySlices: DonutSlice[] = [
        {
            label: 'Construction Supply',
            value: 1496,
            display: '1,496',
            color: '#1d70b8',
        },
        {
            label: 'Drugs and Medicine',
            value: 1056,
            display: '1,056',
            color: '#15803d',
        },
        {
            label: 'Electrical Supply',
            value: 836,
            display: '836',
            color: '#f59e0b',
        },
        {
            label: 'Food Supply',
            value: 572,
            display: '572',
            color: '#0284c7',
        },
        {
            label: 'Forms & Office',
            value: 440,
            display: '440',
            color: '#0b2b4c',
        },
    ];

    const monthlyTicks = [500, 400, 300, 200, 100, 0];

    return (
        <>
            <Head title="Dashboard" />

            <div className="space-y-5 px-1 py-1">
                {/* 1. Simple Clean Page Title */}
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                    Dashboard
                </h1>

                {/* 2. Three Simple, Refined KPI Cards */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="flex items-center justify-between rounded-xl border border-slate-200/90 bg-white px-5 py-4 shadow-xs">
                        <div>
                            <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                Total PRs
                            </p>
                            <p className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
                                {kpis.totalPrs}
                            </p>
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#1d70b8]">
                            <FileText className="h-5 w-5" />
                        </div>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-slate-200/90 bg-white px-5 py-4 shadow-xs">
                        <div>
                            <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                Pending PRs
                            </p>
                            <p className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
                                {kpis.pendingPrs}
                            </p>
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                            <Clock className="h-5 w-5" />
                        </div>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-slate-200/90 bg-white px-5 py-4 shadow-xs">
                        <div>
                            <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                Registered Suppliers
                            </p>
                            <p className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
                                {kpis.registeredSuppliers}
                            </p>
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                            <Users className="h-5 w-5" />
                        </div>
                    </div>
                </div>

                {/* 3. PRs by Department Bar Graph (No Inner Vertical Scrollbar, Unclipped 1400 Tick) */}
                <div className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-xs">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-sm font-bold text-slate-800">
                            PRs by Department
                        </h2>
                        <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                            {hoveredDept
                                ? `${hoveredDept.dept}: ${hoveredDept.count} PRs`
                                : 'Hover a bar to view count'}
                        </span>
                    </div>

                    <div className="overflow-x-auto overflow-y-hidden">
                        <div className="min-w-[920px] pt-2 pb-2">
                            {/* Chart Canvas with Y-Axis and Gridlines */}
                            <div className="relative flex h-[280px] pr-4 pl-14">
                                {/* Rotated Y-Axis Label */}
                                <div className="absolute top-1/2 -left-1 -translate-y-1/2 -rotate-90 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                                    PR Count
                                </div>

                                {/* Horizontal Grid Lines & Y-Axis Ticks */}
                                <div className="pointer-events-none absolute inset-y-0 right-4 left-14 flex flex-col justify-between">
                                    {yTicks.map((tick) => (
                                        <div
                                            key={tick}
                                            className="relative flex w-full items-center border-b border-slate-100"
                                        >
                                            <span className="absolute -left-9 w-7 text-right font-mono text-[10px] font-medium text-slate-400">
                                                {tick}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                {/* Vertical Grid Lines + Blue Bars */}
                                <div className="relative z-10 flex h-full w-full items-end justify-between border-l border-slate-200">
                                    {departmentChart.map((row, idx) => {
                                        const targetPct = Math.min(
                                            100,
                                            Math.max(
                                                1.5,
                                                (row.count / maxY) * 100,
                                            ),
                                        );
                                        const heightPct = chartMounted ? targetPct : 0;
                                        const isHovered =
                                            hoveredDept?.dept === row.dept;
                                        return (
                                            <div
                                                key={row.dept}
                                                onMouseEnter={() =>
                                                    setHoveredDept(row)
                                                }
                                                onMouseLeave={() =>
                                                    setHoveredDept(null)
                                                }
                                                className="flex h-full flex-1 flex-col items-center justify-end border-r border-slate-100/80 px-1"
                                            >
                                                <div
                                                    style={{
                                                        height: `${heightPct}%`,
                                                        transition: `height 850ms cubic-bezier(0.16, 1, 0.3, 1) ${Math.min(idx * 22, 550)}ms, background-color 150ms`,
                                                    }}
                                                    className={`w-full max-w-[14px] rounded-t-[3px] ${
                                                        isHovered
                                                            ? 'bg-[#0b2b4c]'
                                                            : 'bg-[#1a66ff]'
                                                    }`}
                                                    title={`${row.dept}: ${row.count} PRs`}
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Compact Diagonal X-Axis Labels with Tooltip */}
                            <div className="mt-2 flex justify-between overflow-hidden pr-4 pl-14">
                                {departmentChart.map((row) => {
                                    const short = row.dept
                                        .replace("CITY MAYOR'S OFFICE", 'CMO')
                                        .replace("CITY GENERAL SERVICES OFFICE", 'GSO')
                                        .replace("CITY ENVIRONMENT AND NATURAL RESOURCES OFFICE", 'CENRO')
                                        .replace("CITY SOCIAL WELFARE AND DEVELOPMENT OFFICE", 'CSWDO')
                                        .replace("CITY HUMAN RESOURCE MANAGEMENT OFFICE", 'CHRMO')
                                        .replace("CITY PLANNING AND DEVELOPMENT OFFICE", 'CPDO')
                                        .replace("OFFICE OF THE SANGGUNIANG PANLUNGSOD", 'SP')
                                        .replace("OFFICE OF THE VICE MAYOR", 'OVM')
                                        .replace("CITY ACCOUNTANT'S OFFICE", 'ACCOUNTING')
                                        .replace("CITY AGRICULTURIST'S OFFICE", 'CAGRO')
                                        .replace("CITY ARCHITECT'S OFFICE", 'ARCHITECT')
                                        .replace("CITY ASSESSOR'S OFFICE", 'ASSESSOR')
                                        .replace("CITY ENGINEER'S OFFICE", 'ENGINEER')
                                        .replace("CITY VETERINARIAN'S OFFICE", 'VET')
                                        .replace("CITY TREASURER'S OFFICE", 'TREASURER')
                                        .replace("CITY ECONOMIC ENTERPRISE", 'CEEDO')
                                        .replace("OFFICE OF THE CITY AUDITOR", 'AUDITOR')
                                        .replace("CIVIL REGISTRAR OFFICE", 'LCRO');

                                    return (
                                        <div
                                            key={row.dept}
                                            className="relative h-20 flex-1"
                                        >
                                            <span
                                                className="absolute top-1 right-1/2 origin-top-right -rotate-45 text-[8.5px] font-semibold whitespace-nowrap text-slate-500 uppercase transition-colors hover:text-[#1d70b8]"
                                                title={`${row.dept} (${row.count} PRs)`}
                                            >
                                                {short.length > 16 ? short.slice(0, 16) + '..' : short}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>

                {/* 4. Additional Simple Graphs Below */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                    {/* Graph A: PRs by Status (Donut) */}
                    <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
                        <h2 className="mb-4 text-sm font-bold text-slate-800">
                            PRs by Status
                        </h2>
                        <CleanDonutChart
                            slices={statusSlices}
                            centerLabel="Total PRs"
                            centerValue={String(kpis.totalPrs)}
                        />
                    </div>

                    {/* Graph B: PRs by Category (Donut) */}
                    <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
                        <h2 className="mb-4 text-sm font-bold text-slate-800">
                            PRs by Category
                        </h2>
                        <CleanDonutChart
                            slices={categorySlices}
                            centerLabel="Categories"
                            centerValue="5 Types"
                        />
                    </div>

                    {/* Graph C: Monthly PR Volume (Bar Graph) */}
                    <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-sm font-bold text-slate-800">
                                Monthly PR Volume
                            </h2>
                            {hoveredMonth && (
                                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                                    {hoveredMonth.month}: {hoveredMonth.count} PRs
                                </span>
                            )}
                        </div>

                        <div className="relative flex h-[220px] pt-2 pr-2 pl-9">
                            <div className="pointer-events-none absolute top-2 right-2 bottom-0 left-9 flex flex-col justify-between">
                                {monthlyTicks.map((tick) => (
                                    <div
                                        key={tick}
                                        className="relative flex w-full items-center border-b border-slate-100"
                                    >
                                        <span className="absolute -left-8 w-6 text-right font-mono text-[10px] text-slate-400">
                                            {tick}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <div className="relative z-10 flex h-full w-full items-end justify-between border-l border-slate-200">
                                {MONTHLY_PR_DATA.map((m, idx) => {
                                    const targetPct = Math.round(
                                        (m.count / 500) * 100,
                                    );
                                    const hPct = chartMounted ? targetPct : 0;
                                    const isHovered =
                                        hoveredMonth?.month === m.month;
                                    return (
                                        <div
                                            key={m.month}
                                            onMouseEnter={() =>
                                                setHoveredMonth(m)
                                            }
                                            onMouseLeave={() =>
                                                setHoveredMonth(null)
                                            }
                                            className="flex h-full flex-1 flex-col items-center justify-end border-r border-slate-100/80 px-1"
                                        >
                                            <div
                                                style={{
                                                    height: `${hPct}%`,
                                                    transition: `height 800ms cubic-bezier(0.16, 1, 0.3, 1) ${idx * 40 + 100}ms, background-color 150ms`,
                                                }}
                                                className={`w-full max-w-[16px] rounded-t-[3px] ${
                                                    isHovered
                                                        ? 'bg-[#0b2b4c]'
                                                        : 'bg-[#1a66ff]'
                                                }`}
                                                title={`${m.month}: ${m.count} PRs`}
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="mt-2.5 flex justify-between pr-2 pl-9 text-center text-[10.5px] font-medium text-slate-500">
                            {MONTHLY_PR_DATA.map((m) => (
                                <span key={m.month} className="flex-1">
                                    {m.month}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
