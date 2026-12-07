import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import {
    CheckCircle2,
    ChevronDown,
    FileSpreadsheet,
    FileText,
    Printer,
    Users,
} from 'lucide-react';
import { confirmAction } from '@/components/action-feedback';
import { PrintDocumentModal } from '@/components/print-document-modal';
import { RowActionsMenu } from '@/components/row-actions-menu';
import { LGU_OFFICE_GROUPS } from '@/data/lgu-offices';

interface AbstractPr {
    id: number;
    pr_no: string;
    department: string;
    section: string;
    description: string;
    total_amount: number;
    status: string;
    bac_resolution: string;
    rfq_date_opening: string;
    supplier?: { id: number; name: string };
}

interface BacMemberRow {
    id: number;
    name: string;
    position: string;
    department: string;
    status: string;
}

export default function AbstractDashboard({
    purchaseRequests = [],
    bacMembers = [],
}: {
    purchaseRequests: AbstractPr[];
    bacMembers: BacMemberRow[];
}) {
    const [showBacModal, setShowBacModal] = useState(false);
    const [newMemberName, setNewMemberName] = useState('');
    const [newMemberPos, setNewMemberPos] = useState('BAC Member');
    const [newMemberDept, setNewMemberDept] = useState("CITY ENGINEER'S OFFICE");

    const [printDoc, setPrintDoc] = useState<{
        pr: AbstractPr;
        type: 'abstract' | 'pr' | 'resolution';
    } | null>(null);

    const readyList = purchaseRequests.filter(
        (pr) =>
            pr.status === 'Ready for Abstract' || pr.status === 'Awaiting Quotations'
    );

    const completedList = purchaseRequests.filter(
        (pr) => pr.status === 'Endorsed for PO' || pr.status === 'Completed PO'
    );

    const handleEndorseToPo = (prId: number) => {
        router.post(`/abstract/${prId}/endorse`, {}, { preserveScroll: true });
    };

    const handleAddBacMember = (e: React.FormEvent) => {
        e.preventDefault();
        confirmAction({
            title: 'Add BAC Committee Member',
            message: `Are you sure you want to add "${newMemberName}" (${newMemberPos}) to the BAC Committee?`,
            confirmText: 'Yes, Add Member',
            variant: 'primary',
            successMessage: `Added "${newMemberName}" to BAC Committee.`,
            onConfirm: () => {
                router.post(
                    '/abstract/bac-members',
                    {
                        name: newMemberName,
                        position: newMemberPos,
                        department: newMemberDept,
                    },
                    {
                        onSuccess: () => {
                            setNewMemberName('');
                        },
                    },
                );
            },
        });
    };

    return (
        <>
            <Head title="Abstract of Quotation Dashboard" />

            <div className="space-y-6">
                {/* Clean Modern Header with Manage BAC Members Button */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="flex items-center gap-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0b2b4c] text-[#fde047] shadow-xs">
                            <FileSpreadsheet className="h-5 w-5" />
                        </div>
                        <div>
                            <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                                Abstract of Quotation Dashboard
                            </h1>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Evaluate supplier quotations, print BAC Resolutions, and endorse winning bidders to Purchase Order.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowBacModal(true)}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#1d70b8] px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#165a96]"
                    >
                        <Users className="h-4 w-4 text-[#fde047]" />
                        Manage BAC Members
                    </button>
                </div>

                {/* Table 1: Ready for Abstract */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-white/10">
                        <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                            Ready for Abstract ({readyList.length})
                        </h2>
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                            Pending BAC Endorsement
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-slate-200 bg-[#0b2b4c] text-[11px] font-bold tracking-wider text-white uppercase dark:border-white/10">
                                <tr>
                                    <th className="px-4 py-3.5">PR No.</th>
                                    <th className="px-4 py-3.5">Department</th>
                                    <th className="px-4 py-3.5">Description</th>
                                    <th className="px-4 py-3.5">Responsive Supplier</th>
                                    <th className="px-4 py-3.5 text-right">Amount</th>
                                    <th className="px-4 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {readyList.map((pr) => {
                                    const rowActions = [
                                        {
                                            label: 'Print Abstract of Quotation',
                                            icon: <Printer className="h-3.5 w-3.5" />,
                                            variant: 'primary' as const,
                                            onClick: () =>
                                                setPrintDoc({ pr, type: 'abstract' }),
                                        },
                                        {
                                            label: 'Print Purchase Request',
                                            icon: <FileText className="h-3.5 w-3.5" />,
                                            onClick: () => setPrintDoc({ pr, type: 'pr' }),
                                        },
                                        {
                                            label: 'Print BAC Resolution',
                                            icon: <Printer className="h-3.5 w-3.5" />,
                                            onClick: () =>
                                                setPrintDoc({ pr, type: 'resolution' }),
                                        },
                                        {
                                            label: 'Endorse to Purchase Order',
                                            icon: <CheckCircle2 className="h-3.5 w-3.5" />,
                                            variant: 'success' as const,
                                            onClick: () => handleEndorseToPo(pr.id),
                                        },
                                    ];

                                    return (
                                        <tr
                                            key={pr.id}
                                            className="transition-colors hover:bg-slate-50/90 dark:hover:bg-white/5"
                                        >
                                            <td className="px-4 py-3.5 font-mono font-extrabold text-[#1d70b8] dark:text-sky-400">
                                                {pr.pr_no}
                                            </td>
                                            <td className="px-4 py-3.5 font-bold text-slate-900 dark:text-white">
                                                {pr.department}
                                            </td>
                                            <td className="max-w-xs truncate px-4 py-3.5 text-slate-600 dark:text-slate-300">
                                                {pr.description}
                                            </td>
                                            <td className="px-4 py-3.5 font-semibold text-[#15803d] dark:text-emerald-400">
                                                {pr.supplier?.name ||
                                                    'Davao Del Sur Med & Const Supply Inc.'}
                                            </td>
                                            <td className="px-4 py-3.5 text-right font-extrabold text-slate-900 dark:text-white">
                                                ₱
                                                {Number(pr.total_amount).toLocaleString(
                                                    'en-US',
                                                    {
                                                        minimumFractionDigits: 2,
                                                    }
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5 text-right whitespace-nowrap">
                                                <RowActionsMenu actions={rowActions} />
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Table 2: Completed Abstract */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-white/10">
                        <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                            Completed Abstract ({completedList.length})
                        </h2>
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                            Endorsed to PO
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-slate-200 bg-[#0b2b4c] text-[11px] font-bold tracking-wider text-white uppercase dark:border-white/10">
                                <tr>
                                    <th className="px-4 py-3.5">PR No.</th>
                                    <th className="px-4 py-3.5">Department</th>
                                    <th className="px-4 py-3.5">Winning Supplier</th>
                                    <th className="px-4 py-3.5 text-right">Contract Amount</th>
                                    <th className="px-4 py-3.5">Status</th>
                                    <th className="px-4 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {completedList.map((pr) => (
                                    <tr
                                        key={pr.id}
                                        className="transition-colors hover:bg-slate-50/90 dark:hover:bg-white/5"
                                    >
                                        <td className="px-4 py-3.5 font-mono font-extrabold text-[#1d70b8] dark:text-sky-400">
                                            {pr.pr_no}
                                        </td>
                                        <td className="px-4 py-3.5 font-bold text-slate-900 dark:text-white">
                                            {pr.department}
                                        </td>
                                        <td className="px-4 py-3.5 font-semibold text-slate-700 dark:text-slate-200">
                                            {pr.supplier?.name ||
                                                'Davao Del Sur Med & Const Supply Inc.'}
                                        </td>
                                        <td className="px-4 py-3.5 text-right font-extrabold text-slate-900 dark:text-white">
                                            ₱
                                            {Number(pr.total_amount).toLocaleString('en-US', {
                                                minimumFractionDigits: 2,
                                            })}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <span
                                                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                                                    pr.status === 'Completed PO'
                                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                                                        : 'border-blue-200 bg-blue-50 text-[#1d70b8] dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300'
                                                }`}
                                            >
                                                {pr.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                                            <RowActionsMenu
                                                actions={[
                                                    {
                                                        label: 'Print Abstract of Quotation',
                                                        icon: (
                                                            <Printer className="h-3.5 w-3.5" />
                                                        ),
                                                        variant: 'primary',
                                                        onClick: () =>
                                                            setPrintDoc({
                                                                pr,
                                                                type: 'abstract',
                                                            }),
                                                    },
                                                    {
                                                        label: 'Print BAC Resolution',
                                                        icon: (
                                                            <FileText className="h-3.5 w-3.5" />
                                                        ),
                                                        onClick: () =>
                                                            setPrintDoc({
                                                                pr,
                                                                type: 'resolution',
                                                            }),
                                                    },
                                                ]}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Manage BAC Members Modal */}
            {showBacModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 text-xs shadow-2xl dark:border-white/10 dark:bg-[#0c243d]">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-white/10">
                            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                                Manage Bids and Awards Committee (BAC) Members
                            </h3>
                            <button
                                type="button"
                                onClick={() => setShowBacModal(false)}
                                className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="mt-4 max-h-56 overflow-y-auto rounded-xl border border-slate-200 dark:border-white/10">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-slate-100 font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                    <tr>
                                        <th className="p-2.5">Name</th>
                                        <th className="p-2.5">Position</th>
                                        <th className="p-2.5">Department</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                    {bacMembers.map((bm) => (
                                        <tr key={bm.id}>
                                            <td className="p-2.5 font-bold text-slate-900 dark:text-white">
                                                {bm.name}
                                            </td>
                                            <td className="p-2.5 font-semibold text-[#1d70b8] dark:text-sky-400">
                                                {bm.position}
                                            </td>
                                            <td className="p-2.5 text-slate-600 dark:text-slate-300">
                                                {bm.department}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <form
                            onSubmit={handleAddBacMember}
                            className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-4"
                        >
                            <input
                                type="text"
                                required
                                value={newMemberName}
                                onChange={(e) => setNewMemberName(e.target.value)}
                                placeholder="Full Name & Title"
                                className="rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                            />
                            <input
                                type="text"
                                required
                                value={newMemberPos}
                                onChange={(e) => setNewMemberPos(e.target.value)}
                                placeholder="Position"
                                className="rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                            />
                            <div className="relative">
                                <select
                                    required
                                    value={newMemberDept}
                                    onChange={(e) => setNewMemberDept(e.target.value)}
                                    className="cursor-pointer appearance-none rounded-xl border border-slate-300 bg-white px-3 py-2 pr-9 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                >
                                    <option value="" disabled>-- Select Department / Office --</option>
                                    {LGU_OFFICE_GROUPS.map((grp) => (
                                        <optgroup key={grp.group} label={grp.group}>
                                            {grp.offices.map((off) => (
                                                <option
                                                    key={off.department}
                                                    value={off.department}
                                                >
                                                    {off.department}
                                                </option>
                                            ))}
                                        </optgroup>
                                    ))}
                                </select>
                                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            </div>
                            <button
                                type="submit"
                                className="rounded-xl bg-[#15803d] px-4 py-2 font-extrabold text-white hover:bg-[#16a34a]"
                            >
                                + Add Member
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Print Modal */}
            {printDoc && (
                <PrintDocumentModal
                    isOpen={true}
                    onClose={() => setPrintDoc(null)}
                    title={
                        printDoc.type === 'abstract'
                            ? 'ABSTRACT OF QUOTATIONS'
                            : printDoc.type === 'resolution'
                              ? `BAC RESOLUTION RECOMMENDING AWARD NO. ${printDoc.pr.bac_resolution || printDoc.pr.pr_no}`
                              : 'PURCHASE REQUEST'
                    }
                    subtitle={`PR No. ${printDoc.pr.pr_no} • ${printDoc.pr.description}`}
                    referenceNo={printDoc.pr.pr_no}
                    department={printDoc.pr.department}
                    date={printDoc.pr.rfq_date_opening || '2026-11-05'}
                    signatories={bacMembers.slice(0, 3).map((m) => ({
                        label: m.position,
                        name: m.name,
                        position: m.department,
                    }))}
                >
                    <div className="space-y-3 text-xs">
                        <p>
                            Upon opening of quotations and pre-screening verification via the{' '}
                            <strong>Digos City BAC Pre-Screener</strong> under Republic Act
                            No. 9184, the Bids and Awards Committee hereby certifies that{' '}
                            <strong>
                                {printDoc.pr.supplier?.name ||
                                    'Davao Del Sur Med & Const Supply Inc.'}
                            </strong>{' '}
                            submitted the Lowest Calculated and Responsive Quotation in the amount
                            of{' '}
                            <strong>
                                ₱
                                {Number(printDoc.pr.total_amount).toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                })}
                            </strong>
                            .
                        </p>
                    </div>
                </PrintDocumentModal>
            )}
        </>
    );
}
