import React from 'react';
import { Head } from '@inertiajs/react';
import { FileSpreadsheet } from 'lucide-react';

interface SummaryRow {
    dept: string;
    count: number;
    amount: number;
}

export default function PrSummary({
    summaryRows = [],
}: {
    summaryRows: SummaryRow[];
}) {
    const grandTotalPrs = summaryRows.reduce((acc, r) => acc + r.count, 0);
    const grandTotalAmount = summaryRows.reduce((acc, r) => acc + r.amount, 0);

    return (
        <>
            <Head title="PR Summary by Department" />

            <div className="space-y-5">
                {/* Clean Modern Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="flex items-center gap-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0b2b4c] text-[#fde047] shadow-xs">
                            <FileSpreadsheet className="h-5 w-5" />
                        </div>
                        <div>
                            <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                                Purchase Request Summary by Department
                            </h1>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Aggregated PR count and total procurement amount across all 32 Digos City LGU Departments.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 dark:border-white/15 dark:bg-white/5 dark:text-slate-200">
                            Total PRs:{' '}
                            <span className="font-extrabold text-[#1d70b8] dark:text-sky-400">
                                {grandTotalPrs.toLocaleString()}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Clean Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-slate-200 bg-[#0b2b4c] text-[11px] font-bold tracking-wider text-white uppercase dark:border-white/10">
                                <tr>
                                    <th className="w-14 px-4 py-3.5">#</th>
                                    <th className="px-4 py-3.5">Department / Office</th>
                                    <th className="px-4 py-3.5 text-right">Total PRs</th>
                                    <th className="px-4 py-3.5 text-right">Total Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {summaryRows.map((row, idx) => (
                                    <tr
                                        key={row.dept}
                                        className="transition-colors hover:bg-slate-50/90 dark:hover:bg-white/5"
                                    >
                                        <td className="px-4 py-3 font-mono text-slate-400">
                                            {idx + 1}
                                        </td>
                                        <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                                            {row.dept}
                                        </td>
                                        <td className="px-4 py-3 text-right font-extrabold text-[#1d70b8] dark:text-sky-400">
                                            {row.count.toLocaleString()}
                                        </td>
                                        <td className="px-4 py-3 text-right font-extrabold text-slate-900 dark:text-white">
                                            ₱
                                            {row.amount.toLocaleString('en-US', {
                                                minimumFractionDigits: 2,
                                            })}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="border-t-2 border-slate-200 bg-slate-50 font-extrabold text-slate-900 dark:border-white/15 dark:bg-slate-900/50 dark:text-white">
                                <tr>
                                    <td colSpan={2} className="px-4 py-3.5 text-right">
                                        GRAND TOTAL ACROSS LGU DEPARTMENTS:
                                    </td>
                                    <td className="px-4 py-3.5 text-right text-[#1d70b8] dark:text-sky-400">
                                        {grandTotalPrs.toLocaleString()}
                                    </td>
                                    <td className="px-4 py-3.5 text-right text-[#15803d] dark:text-emerald-400">
                                        ₱
                                        {grandTotalAmount.toLocaleString('en-US', {
                                            minimumFractionDigits: 2,
                                        })}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}
