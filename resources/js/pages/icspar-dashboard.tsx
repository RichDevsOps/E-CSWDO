import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Edit, PackageCheck, Printer } from 'lucide-react';
import { PrintDocumentModal } from '@/components/print-document-modal';
import { RowActionsMenu } from '@/components/row-actions-menu';

interface IcsParRow {
    id: number;
    pr_no: string;
    department: string;
    description: string;
    po_date: string;
    total_amount: number;
    supplier_id?: number;
    supplier?: { id: number; name: string };
}

export default function IcsParDashboard({
    purchaseRequests = [],
    suppliers = [],
}: {
    purchaseRequests: IcsParRow[];
    suppliers: Array<{ id: number; name: string }>;
}) {
    const [printRow, setPrintRow] = useState<IcsParRow | null>(null);
    const [editRow, setEditRow] = useState<IcsParRow | null>(null);

    const handleSaveEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editRow) return;
        router.put(
            `/po/${editRow.id}`,
            {
                po_date: editRow.po_date,
                supplier_id: editRow.supplier_id,
            },
            { onSuccess: () => setEditRow(null) }
        );
    };

    return (
        <>
            <Head title="ICS / PAR Dashboard" />

            <div className="space-y-5">
                {/* Clean Modern Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="flex items-center gap-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0b2b4c] text-[#fde047] shadow-xs">
                            <PackageCheck className="h-5 w-5" />
                        </div>
                        <div>
                            <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                                ICS / PAR Accountability Dashboard
                            </h1>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Manage property accountability records (ICS for items below ₱50,000; PAR for ₱50,000 and above).
                            </p>
                        </div>
                    </div>
                </div>

                {/* Clean Table with 3-Dots Action Menu */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-slate-200 bg-[#0b2b4c] text-[11px] font-bold tracking-wider text-white uppercase dark:border-white/10">
                                <tr>
                                    <th className="px-4 py-3.5">PR Number</th>
                                    <th className="px-4 py-3.5">Supplier</th>
                                    <th className="px-4 py-3.5">Department</th>
                                    <th className="px-4 py-3.5">Form Type</th>
                                    <th className="px-4 py-3.5">PO Date</th>
                                    <th className="px-4 py-3.5 text-right">Total Amount</th>
                                    <th className="px-4 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {purchaseRequests.map((row) => {
                                    const isPar = Number(row.total_amount) >= 50000;
                                    const rowActions = [
                                        {
                                            label: `Print Official ${isPar ? 'PAR' : 'ICS'} Form`,
                                            icon: <Printer className="h-3.5 w-3.5" />,
                                            variant: 'primary' as const,
                                            onClick: () => setPrintRow(row),
                                        },
                                        {
                                            label: 'Edit Supplier & PO Date',
                                            icon: <Edit className="h-3.5 w-3.5" />,
                                            onClick: () => setEditRow(row),
                                        },
                                    ];

                                    return (
                                        <tr
                                            key={row.id}
                                            className="transition-colors hover:bg-slate-50/90 dark:hover:bg-white/5"
                                        >
                                            <td className="px-4 py-3.5 font-mono font-extrabold text-[#1d70b8] dark:text-sky-400">
                                                {row.pr_no}
                                            </td>
                                            <td className="px-4 py-3.5 font-semibold text-[#15803d] dark:text-emerald-400">
                                                {row.supplier?.name ||
                                                    'Davao Del Sur Med & Const Supply Inc.'}
                                            </td>
                                            <td className="px-4 py-3.5 font-bold text-slate-900 dark:text-white">
                                                {row.department}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <span
                                                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                                                        isPar
                                                            ? 'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300'
                                                            : 'border-sky-200 bg-sky-50 text-[#1d70b8] dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300'
                                                    }`}
                                                >
                                                    {isPar ? 'PAR (≥ ₱50k)' : 'ICS (< ₱50k)'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400">
                                                {row.po_date || '2026-11-05'}
                                            </td>
                                            <td className="px-4 py-3.5 text-right font-extrabold text-slate-900 dark:text-white">
                                                ₱
                                                {Number(row.total_amount).toLocaleString(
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
            </div>

            {editRow && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-xs shadow-2xl dark:border-white/10 dark:bg-[#0c243d]">
                        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                            Edit ICS / PAR Details — {editRow.pr_no}
                        </h3>
                        <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5">
                            <div>
                                <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                                    Supplier
                                </label>
                                <select
                                    value={editRow.supplier_id || ''}
                                    onChange={(e) =>
                                        setEditRow({
                                            ...editRow,
                                            supplier_id: Number(e.target.value),
                                        })
                                    }
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                                >
                                    {suppliers.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                                    PO Date
                                </label>
                                <input
                                    type="date"
                                    value={editRow.po_date || '2026-11-05'}
                                    onChange={(e) =>
                                        setEditRow({ ...editRow, po_date: e.target.value })
                                    }
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                                />
                            </div>
                            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-white/10">
                                <button
                                    type="button"
                                    onClick={() => setEditRow(null)}
                                    className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="rounded-xl bg-[#1d70b8] px-4 py-2 font-extrabold text-white hover:bg-[#165a96]"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {printRow && (
                <PrintDocumentModal
                    isOpen={true}
                    onClose={() => setPrintRow(null)}
                    title={
                        printRow.total_amount >= 50000
                            ? 'PROPERTY ACKNOWLEDGMENT RECEIPT (PAR - APPENDIX 71)'
                            : 'INVENTORY CUSTODIAN SLIP (ICS - APPENDIX 59)'
                    }
                    subtitle={`Supplier: ${printRow.supplier?.name || 'Davao Del Sur Med & Const Supply Inc.'}`}
                    referenceNo={`PR No. ${printRow.pr_no}`}
                    department={printRow.department}
                    date={printRow.po_date || '2026-11-05'}
                >
                    <p className="text-xs">
                        Received from General Services Office (CGSO) the property items under{' '}
                        <strong>{printRow.description}</strong> amounting to{' '}
                        <strong>
                            ₱
                            {Number(printRow.total_amount).toLocaleString('en-US', {
                                minimumFractionDigits: 2,
                            })}
                        </strong>
                        .
                    </p>
                </PrintDocumentModal>
            )}
        </>
    );
}
