import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { FileText, Printer, Save } from 'lucide-react';
import { PrintDocumentModal } from '@/components/print-document-modal';
import { RowActionsMenu } from '@/components/row-actions-menu';

interface RisRow {
    id: number;
    pr_no: string;
    department: string;
    description: string;
    ris_no: string;
    sai_no: string;
    responsibility_center: string;
    ris_code: string;
    ris_status: string;
}

export default function RisDashboard({
    purchaseRequests = [],
}: {
    purchaseRequests: RisRow[];
}) {
    const [rows, setRows] = useState<RisRow[]>(purchaseRequests);
    const [printRow, setPrintRow] = useState<RisRow | null>(null);

    const updateField = (id: number, field: keyof RisRow, value: string) => {
        setRows((prev) =>
            prev.map((r) => (r.id === id ? { ...r, [field]: value } : r))
        );
    };

    const handleSave = (row: RisRow) => {
        router.put(
            `/ris/${row.id}`,
            {
                ris_no: row.ris_no,
                sai_no: row.sai_no,
                responsibility_center: row.responsibility_center,
                ris_code: row.ris_code,
                ris_status: 'Completed RIS',
            },
            { preserveScroll: true }
        );
    };

    return (
        <>
            <Head title="Requisition and Issue Slip (RIS) Dashboard" />

            <div className="space-y-5">
                {/* Clean Modern Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="flex items-center gap-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0b2b4c] text-[#fde047] shadow-xs">
                            <FileText className="h-5 w-5" />
                        </div>
                        <div>
                            <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                                Requisition and Issue Slip (RIS) Dashboard
                            </h1>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Encode RIS No., SAI No., Responsibility Center, and Account Code for completed Purchase Orders.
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
                                    <th className="px-4 py-3.5">RIS No.</th>
                                    <th className="px-4 py-3.5">SAI No.</th>
                                    <th className="px-4 py-3.5">Responsibility Center</th>
                                    <th className="px-4 py-3.5">Account Code</th>
                                    <th className="px-4 py-3.5">Status</th>
                                    <th className="px-4 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {rows.map((row) => {
                                    const rowActions = [
                                        {
                                            label: 'Save RIS Details',
                                            icon: <Save className="h-3.5 w-3.5" />,
                                            variant: 'success' as const,
                                            onClick: () => handleSave(row),
                                        },
                                        {
                                            label: 'Print Official RIS Form',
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
                                                    value={row.ris_no || ''}
                                                    onChange={(e) =>
                                                        updateField(
                                                            row.id,
                                                            'ris_no',
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder="RIS-2026-..."
                                                    className="w-32 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 py-1.5 text-xs font-medium focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800"
                                                />
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <input
                                                    type="text"
                                                    value={row.sai_no || ''}
                                                    onChange={(e) =>
                                                        updateField(
                                                            row.id,
                                                            'sai_no',
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder="SAI-2026-..."
                                                    className="w-28 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 py-1.5 text-xs font-medium focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800"
                                                />
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <input
                                                    type="text"
                                                    value={row.responsibility_center || ''}
                                                    onChange={(e) =>
                                                        updateField(
                                                            row.id,
                                                            'responsibility_center',
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder="1011-CMO"
                                                    className="w-32 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 py-1.5 text-xs font-medium focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800"
                                                />
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <input
                                                    type="text"
                                                    value={row.ris_code || ''}
                                                    onChange={(e) =>
                                                        updateField(
                                                            row.id,
                                                            'ris_code',
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder="5-02-03-010"
                                                    className="w-28 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 py-1.5 text-xs font-medium focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800"
                                                />
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
                                                    {row.ris_status || 'Awaiting RIS Details'}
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

            {printRow && (
                <PrintDocumentModal
                    isOpen={true}
                    onClose={() => setPrintRow(null)}
                    title="REQUISITION AND ISSUE SLIP (RIS - APPENDIX 63)"
                    subtitle={`RIS No.: ${printRow.ris_no || 'RIS-2026-001'} • SAI No.: ${printRow.sai_no || 'SAI-2026-001'} • Responsibility Center: ${printRow.responsibility_center || '1011'}`}
                    referenceNo={printRow.pr_no}
                    department={printRow.department}
                    date={new Date().toLocaleDateString()}
                >
                    <p className="text-xs">
                        Requisition and Issue Slip for <strong>{printRow.description}</strong>{' '}
                        under Responsibility Center Code{' '}
                        <strong>{printRow.ris_code || '5-02-03-010'}</strong>.
                    </p>
                </PrintDocumentModal>
            )}
        </>
    );
}
