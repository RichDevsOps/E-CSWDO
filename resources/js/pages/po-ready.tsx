import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import {
    CheckCircle2,
    Edit,
    Printer,
    ShoppingCart,
} from 'lucide-react';
import { confirmAction } from '@/components/action-feedback';
import { PrintDocumentModal } from '@/components/print-document-modal';
import { RowActionsMenu } from '@/components/row-actions-menu';

interface PoRecord {
    id: number;
    pr_no: string;
    po_no: string;
    po_date: string;
    department: string;
    description: string;
    total_amount: number;
    delivery_term: string;
    status: string;
    supplier_id?: number;
    supplier?: { id: number; name: string };
}

export default function PoReady({
    purchaseOrders = [],
    suppliers = [],
}: {
    purchaseOrders: PoRecord[];
    suppliers: Array<{ id: number; name: string }>;
}) {
    const [printPo, setPrintPo] = useState<PoRecord | null>(null);
    const [editPo, setEditPo] = useState<PoRecord | null>(null);

    const handleMarkComplete = (po: PoRecord) => {
        router.put(
            `/po/${po.id}`,
            {
                po_no: po.po_no || `PO-2026-${po.pr_no}`,
                po_date: po.po_date || '2026-11-10',
                delivery_term: po.delivery_term || '7',
                supplier_id: po.supplier_id,
                status: 'Completed PO',
            },
            { preserveScroll: true }
        );
    };

    const handleSaveEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editPo) return;
        confirmAction({
            title: 'Save Purchase Order Changes',
            message: `Are you sure you want to save changes to Purchase Order ${editPo.po_no || editPo.pr_no}?`,
            confirmText: 'Yes, Save PO',
            variant: 'primary',
            successMessage: `Saved Purchase Order ${editPo.po_no || editPo.pr_no}.`,
            onConfirm: () => {
                router.put(
                    `/po/${editPo.id}`,
                    {
                        po_no: editPo.po_no,
                        po_date: editPo.po_date,
                        delivery_term: editPo.delivery_term,
                        supplier_id: editPo.supplier_id,
                        status: editPo.status,
                    },
                    { onSuccess: () => setEditPo(null) },
                );
            },
        });
    };

    return (
        <>
            <Head title="Purchase Orders (Endorsed for PO)" />

            <div className="space-y-5">
                {/* Clean Modern Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="flex items-center gap-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0b2b4c] text-[#fde047] shadow-xs">
                            <ShoppingCart className="h-5 w-5" />
                        </div>
                        <div>
                            <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                                Purchase Orders — Endorsed for PO
                            </h1>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Manage endorsed Purchase Orders, edit delivery terms, and mark completed POs.
                            </p>
                        </div>
                    </div>

                    <span className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-extrabold text-slate-700 dark:border-white/15 dark:bg-white/5 dark:text-slate-200">
                        Total Endorsed POs: {purchaseOrders.length}
                    </span>
                </div>

                {/* Clean Table with 3-Dots Action Menu */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-slate-200 bg-[#0b2b4c] text-[11px] font-bold tracking-wider text-white uppercase dark:border-white/10">
                                <tr>
                                    <th className="px-4 py-3.5">PR No.</th>
                                    <th className="px-4 py-3.5">PO Number</th>
                                    <th className="px-4 py-3.5">Department</th>
                                    <th className="px-4 py-3.5">Supplier</th>
                                    <th className="px-4 py-3.5">PO Date</th>
                                    <th className="px-4 py-3.5 text-right">Amount</th>
                                    <th className="px-4 py-3.5">Status</th>
                                    <th className="px-4 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {purchaseOrders.map((po) => {
                                    const rowActions = [
                                        {
                                            label: 'Print Purchase Order',
                                            icon: <Printer className="h-3.5 w-3.5" />,
                                            variant: 'primary' as const,
                                            onClick: () => setPrintPo(po),
                                        },
                                        {
                                            label: 'Edit PO Details',
                                            icon: <Edit className="h-3.5 w-3.5" />,
                                            onClick: () => setEditPo(po),
                                        },
                                        ...(po.status !== 'Completed PO'
                                            ? [
                                                  {
                                                      label: 'Mark as Completed PO',
                                                      icon: (
                                                          <CheckCircle2 className="h-3.5 w-3.5" />
                                                      ),
                                                      variant: 'success' as const,
                                                      onClick: () => handleMarkComplete(po),
                                                  },
                                              ]
                                            : []),
                                    ];

                                    return (
                                        <tr
                                            key={po.id}
                                            className="transition-colors hover:bg-slate-50/90 dark:hover:bg-white/5"
                                        >
                                            <td className="px-4 py-3.5 font-mono font-extrabold text-[#1d70b8] dark:text-sky-400">
                                                {po.pr_no}
                                            </td>
                                            <td className="px-4 py-3.5 font-mono font-bold text-slate-900 dark:text-white">
                                                {po.po_no || `PO-${po.pr_no}`}
                                            </td>
                                            <td className="px-4 py-3.5 font-semibold text-slate-800 dark:text-slate-200">
                                                {po.department}
                                            </td>
                                            <td className="px-4 py-3.5 font-semibold text-[#15803d] dark:text-emerald-400">
                                                {po.supplier?.name ||
                                                    'Davao Del Sur Med & Const Supply Inc.'}
                                            </td>
                                            <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400">
                                                {po.po_date}
                                            </td>
                                            <td className="px-4 py-3.5 text-right font-extrabold text-slate-900 dark:text-white">
                                                ₱
                                                {Number(po.total_amount).toLocaleString(
                                                    'en-US',
                                                    {
                                                        minimumFractionDigits: 2,
                                                    }
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <span
                                                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                                                        po.status === 'Completed PO'
                                                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                                                            : 'border-blue-200 bg-blue-50 text-[#1d70b8] dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300'
                                                    }`}
                                                >
                                                    {po.status}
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

            {editPo && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-xs shadow-2xl dark:border-white/10 dark:bg-[#0c243d]">
                        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                            Edit Purchase Order — {editPo.pr_no}
                        </h3>
                        <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5">
                            <div>
                                <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                                    PO Number
                                </label>
                                <input
                                    type="text"
                                    value={editPo.po_no || `PO-${editPo.pr_no}`}
                                    onChange={(e) =>
                                        setEditPo({ ...editPo, po_no: e.target.value })
                                    }
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                                    Supplier
                                </label>
                                <select
                                    value={editPo.supplier_id || ''}
                                    onChange={(e) =>
                                        setEditPo({
                                            ...editPo,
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
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                                        PO Date
                                    </label>
                                    <input
                                        type="date"
                                        value={editPo.po_date || '2026-11-10'}
                                        onChange={(e) =>
                                            setEditPo({ ...editPo, po_date: e.target.value })
                                        }
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                                        Delivery Term (Days)
                                    </label>
                                    <input
                                        type="text"
                                        value={editPo.delivery_term || '7'}
                                        onChange={(e) =>
                                            setEditPo({
                                                ...editPo,
                                                delivery_term: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-white/10">
                                <button
                                    type="button"
                                    onClick={() => setEditPo(null)}
                                    className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="rounded-xl bg-[#1d70b8] px-4 py-2 font-extrabold text-white hover:bg-[#165a96]"
                                >
                                    Save PO
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {printPo && (
                <PrintDocumentModal
                    isOpen={true}
                    onClose={() => setPrintPo(null)}
                    title="PURCHASE ORDER (APPENDIX 61)"
                    subtitle={`Supplier: ${printPo.supplier?.name || 'Davao Del Sur Med & Const Supply Inc.'} • Delivery Term: ${printPo.delivery_term} Days`}
                    referenceNo={printPo.po_no || `PO-${printPo.pr_no}`}
                    department={printPo.department}
                    date={printPo.po_date}
                >
                    <div className="space-y-3 text-xs">
                        <p>
                            Gentlemen: Please furnish this Office the following articles subject
                            to the terms and conditions contained herein for{' '}
                            <strong>{printPo.description}</strong> in the total contract amount of{' '}
                            <strong>
                                ₱
                                {Number(printPo.total_amount).toLocaleString('en-US', {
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
