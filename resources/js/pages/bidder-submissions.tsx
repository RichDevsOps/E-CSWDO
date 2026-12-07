import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    BrainCircuit,
    CheckCircle2,
    ExternalLink,
    FolderCheck,
    ShieldAlert,
} from 'lucide-react';
import { RowActionsMenu } from '@/components/row-actions-menu';

interface SubmissionRow {
    id: number;
    submission_code: string;
    bidder_name: string;
    tin_number: string;
    bid_amount: number;
    overall_status: string;
    overall_confidence: number;
    admin_remarks: string;
    reviewed_by?: string;
    purchase_request?: {
        pr_no: string;
        department: string;
    };
    documents?: Array<{
        id: number;
        original_filename: string;
        predicted_class: string;
        confidence_score: number;
        status: string;
    }>;
}

export default function BidderSubmissions({
    submissions = [],
}: {
    submissions: SubmissionRow[];
}) {
    return (
        <>
            <Head title="Bidder Submissions — Suppliers" />

            <div className="space-y-5">
                {/* Clean Modern Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="flex items-center gap-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0b2b4c] text-[#fde047] shadow-xs">
                            <FolderCheck className="h-5 w-5" />
                        </div>
                        <div>
                            <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                                Bidder Submissions &amp; Eligibility Registry
                            </h1>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                All supplier bid envelopes processed through the BAC Pre-Screener.
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/bac-pre-screener"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#1d70b8] px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#165a96]"
                    >
                        <BrainCircuit className="h-4 w-4 text-[#fde047]" />
                        Open BAC Pre-Screener
                    </Link>
                </div>

                {/* Clean Table with 3-Dots Action Menu */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-slate-200 bg-[#0b2b4c] text-[11px] font-bold tracking-wider text-white uppercase dark:border-white/10">
                                <tr>
                                    <th className="px-4 py-3.5">Submission Code</th>
                                    <th className="px-4 py-3.5">PR No. / Department</th>
                                    <th className="px-4 py-3.5">Bidder / Supplier Name</th>
                                    <th className="px-4 py-3.5">TIN Number</th>
                                    <th className="px-4 py-3.5 text-right">Bid Amount</th>
                                    <th className="px-4 py-3.5 text-center">Confidence</th>
                                    <th className="px-4 py-3.5">Eligibility Status</th>
                                    <th className="px-4 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {submissions.map((sub) => {
                                    const isEligible =
                                        sub.overall_status.includes('ELIGIBLE') ||
                                        sub.overall_status.includes('APPROVED');

                                    return (
                                        <tr
                                            key={sub.id}
                                            className="transition-colors hover:bg-slate-50/90 dark:hover:bg-white/5"
                                        >
                                            <td className="px-4 py-3.5 font-mono font-extrabold text-[#1d70b8] dark:text-sky-400">
                                                {sub.submission_code}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="font-bold text-slate-900 dark:text-white">
                                                    {sub.purchase_request?.pr_no ?? '26-07-3161'}
                                                </div>
                                                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                                    {sub.purchase_request?.department}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 font-extrabold text-slate-900 dark:text-white">
                                                {sub.bidder_name}
                                            </td>
                                            <td className="px-4 py-3.5 font-mono text-slate-600 dark:text-slate-300">
                                                {sub.tin_number}
                                            </td>
                                            <td className="px-4 py-3.5 text-right font-extrabold text-slate-900 dark:text-white">
                                                ₱
                                                {Number(sub.bid_amount).toLocaleString(
                                                    'en-US',
                                                    {
                                                        minimumFractionDigits: 2,
                                                    }
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5 text-center font-extrabold text-[#1d70b8] dark:text-sky-400">
                                                {sub.overall_confidence}%
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <span
                                                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                                                        isEligible
                                                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                                                            : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300'
                                                    }`}
                                                >
                                                    {isEligible ? (
                                                        <CheckCircle2 className="h-3 w-3" />
                                                    ) : (
                                                        <ShieldAlert className="h-3 w-3" />
                                                    )}
                                                    {sub.overall_status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5 text-right whitespace-nowrap">
                                                <RowActionsMenu
                                                    actions={[
                                                        {
                                                            label: 'Open Eligibility Scorecard',
                                                            icon: (
                                                                <ExternalLink className="h-3.5 w-3.5" />
                                                            ),
                                                            variant: 'primary',
                                                            onClick: () =>
                                                                router.visit('/bac-pre-screener'),
                                                        },
                                                    ]}
                                                />
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}
