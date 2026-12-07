import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import {
    ClipboardCheck,
    Edit,
    Printer,
    Save,
} from 'lucide-react';
import { PrintDocumentModal } from '@/components/print-document-modal';
import { RowActionsMenu } from '@/components/row-actions-menu';

interface IarRow {
    id: number;
    pr_no: string;
    department: string;
    description: string;
    total_amount: number;
    charge_invoice_no: string;
    charge_invoice_date: string;
    iar_status: string;
    supplier?: { name: string };
    items?: Array<{
        id: number;
        item_description: string;
        qty: number;
        unit: string;
        unit_cost: number;
        amount: number;
    }>;
}

export default function IarDashboard({
    purchaseRequests = [],
}: {
    purchaseRequests: IarRow[];
}) {
    const [rows, setRows] = useState<IarRow[]>(purchaseRequests);
    const [printRow, setPrintRow] = useState<IarRow | null>(null);
    const [editItemsRow, setEditItemsRow] = useState<IarRow | null>(null);

    const updateField = (id: number, field: keyof IarRow, value: string) => {
        setRows((prev) =>
            prev.map((r) => (r.id === id ? { ...r, [field]: value } : r))
        );
    };

    const handleSave = (row: IarRow) => {
        router.put(
            `/iar/${row.id}`,
            {
                charge_invoice_no: row.charge_invoice_no,
                charge_invoice_date: row.charge_invoice_date,
                iar_status: 'Inspected & Accepted',
            },
            { preserveScroll: true }
        );
    };

    return (
        <>
            <Head title="Inspection and Acceptance Report (IAR) Dashboard" />

            <div className="space-y-5">
                {/* Clean Modern Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="flex items-center gap-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0b2b4c] text-[#fde047] shadow-xs">
                            <ClipboardCheck className="h-5 w-5" />
                        </div>
                        <div>
                            <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                                Inspection and Acceptance Report (IAR) Dashboard
                            </h1>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Record Charge Invoice No., Charge Invoice Date, and generate official IAR certificates.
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
                                    <th className="px-4 py-3.5">PR No.</th>
                                    <th className="px-4 py-3.5">Department</th>
                                    <th className="px-4 py-3.5">Charge Invoice No.</th>
                                    <th className="px-4 py-3.5">Charge Invoice Date</th>
                                    <th className="px-4 py-3.5">Status</th>
                                    <th className="px-4 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {rows.map((row) => {
                                    const rowActions = [
                                        {
                                            label: 'Save IAR Details',
                                            icon: <Save className="h-3.5 w-3.5" />,
                                            variant: 'success' as const,
                                            onClick: () => handleSave(row),
                                        },
                                        {
                                            label: 'Inspect / View Delivered Items',
                                            icon: <Edit className="h-3.5 w-3.5" />,
                                            onClick: () => setEditItemsRow(row),
                                        },
                                        {
                                            label: 'Print Official IAR Certificate',
                                            icon: <Printer className="h-3.5 w-3.5" />,
                                            variant: 'primary' as const,
                                            onClick: () => setPrintRow(row),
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
                                            <td className="px-4 py-3.5 font-bold text-slate-900 dark:text-white">
                                                {row.department}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <input
                                                    type="text"
                                                    value={row.charge_invoice_no || ''}
                                                    onChange={(e) =>
                                                        updateField(
                                                            row.id,
                                                            'charge_invoice_no',
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder="CI-2026-..."
                                                    className="w-40 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-1.5 text-xs font-medium focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800"
                                                />
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <input
                                                    type="date"
                                                    value={
                                                        row.charge_invoice_date || '2026-11-10'
                                                    }
                                                    onChange={(e) =>
                                                        updateField(
                                                            row.id,
                                                            'charge_invoice_date',
                                                            e.target.value
                                                        )
                                                    }
                                                    className="rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-1.5 text-xs font-medium focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800"
                                                />
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
                                                    {row.iar_status || 'Awaiting Invoice Details'}
                                                </span>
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

            {editItemsRow && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-xs shadow-2xl dark:border-white/10 dark:bg-[#0c243d]">
                        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                            Inspect Delivered Items — PR #{editItemsRow.pr_no}
                        </h3>
                        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 dark:border-white/10">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-slate-100 font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                    <tr>
                                        <th className="p-2.5">Description</th>
                                        <th className="p-2.5 text-center">Qty</th>
                                        <th className="p-2.5 text-center">Unit</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                    {(editItemsRow.items || []).map((it) => (
                                        <tr key={it.id}>
                                            <td className="p-2.5 font-medium text-slate-900 dark:text-white">
                                                {it.item_description}
                                            </td>
                                            <td className="p-2.5 text-center font-bold">
                                                {it.qty}
                                            </td>
                                            <td className="p-2.5 text-center text-slate-500">
                                                {it.unit}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="mt-5 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setEditItemsRow(null)}
                                className="rounded-xl bg-[#1d70b8] px-4 py-2 font-extrabold text-white hover:bg-[#165a96]"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {printRow && (
                <PrintDocumentModal
                    isOpen={true}
                    onClose={() => setPrintRow(null)}
                    title="INSPECTION AND ACCEPTANCE REPORT (IAR - APPENDIX 62)"
                    subtitle={`Charge Invoice No.: ${printRow.charge_invoice_no || 'CI-2026-001'} • Invoice Date: ${printRow.charge_invoice_date || '2026-11-10'}`}
                    referenceNo={`PR No. ${printRow.pr_no}`}
                    department={printRow.department}
                    date={printRow.charge_invoice_date || '2026-11-10'}
                >
                    <p className="text-xs">
                        Inspected, verified, and found in order as to quantity and specifications
                        for <strong>{printRow.description}</strong>. Complete delivery accepted.
                    </p>
                </PrintDocumentModal>
            )}
        </>
    );
}
