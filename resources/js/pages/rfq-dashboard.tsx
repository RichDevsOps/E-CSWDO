import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import {
    Edit,
    FileText,
    Printer,
    RotateCcw,
    Save,
    Search,
} from 'lucide-react';
import { PrintDocumentModal } from '@/components/print-document-modal';
import { RowActionsMenu } from '@/components/row-actions-menu';

interface RfqRecord {
    id: number;
    pr_no: string;
    department: string;
    section: string;
    description: string;
    total_amount: number;
    rfq_date_prepared: string;
    rfq_date_opening: string;
    rfq_mode: string;
    bac_resolution: string;
    po_date: string;
    delivery_term: string;
    rfq_status: string;
    status: string;
    items?: Array<{
        id: number;
        item_description: string;
        qty: number;
        unit: string;
        unit_cost: number;
        amount: number;
    }>;
}

export default function RfqDashboard({
    rfqs = [],
}: {
    rfqs: RfqRecord[];
}) {
    const [rows, setRows] = useState<RfqRecord[]>(rfqs);
    const [searchText, setSearchText] = useState('');
    const [modeFilter, setModeFilter] = useState('All Modes');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [printRfq, setPrintRfq] = useState<RfqRecord | null>(null);
    const [editModalRfq, setEditModalRfq] = useState<RfqRecord | null>(null);

    const updateRowField = (id: number, field: keyof RfqRecord, value: string) => {
        setRows((prev) =>
            prev.map((r) => (r.id === id ? { ...r, [field]: value } : r))
        );
    };

    const handleSaveRfq = (row: RfqRecord) => {
        router.put(
            `/rfq/${row.id}`,
            {
                rfq_date_prepared: row.rfq_date_prepared,
                rfq_date_opening: row.rfq_date_opening,
                rfq_mode: row.rfq_mode,
                bac_resolution: row.bac_resolution,
                po_date: row.po_date,
                delivery_term: row.delivery_term,
                rfq_status: row.rfq_status,
            },
            { preserveScroll: true }
        );
    };

    const filteredRows = rows.filter((r) => {
        const matchSearch =
            !searchText ||
            r.pr_no.toLowerCase().includes(searchText.toLowerCase()) ||
            r.department.toLowerCase().includes(searchText.toLowerCase()) ||
            (r.section || '').toLowerCase().includes(searchText.toLowerCase()) ||
            (r.bac_resolution || '').toLowerCase().includes(searchText.toLowerCase());

        const matchMode = modeFilter === 'All Modes' || r.rfq_mode === modeFilter;

        return matchSearch && matchMode;
    });

    return (
        <>
            <Head title="Request for Quotation Dashboard" />

            <div className="space-y-5">
                {/* Clean Modern Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="flex items-center gap-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0b2b4c] text-[#fde047] shadow-xs">
                            <FileText className="h-5 w-5" />
                        </div>
                        <div>
                            <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                                Request for Quotation (RFQ) Dashboard
                            </h1>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Set RFQ dates, assign BAC resolution numbers, and transmit quotations to Abstract.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setSearchText('');
                            setModeFilter('All Modes');
                            setFromDate('');
                            setToDate('');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#1d70b8] px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#165a96]"
                    >
                        View All RFQs ({rows.length})
                    </button>
                </div>

                {/* Filter Bar */}
                <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="relative min-w-[240px] flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            placeholder="Search by PR #, Department, Section, or BAC Resolution..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3.5 pl-10 text-xs text-slate-900 transition focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800/80 dark:text-white"
                        />
                    </div>

                    <select
                        value={modeFilter}
                        onChange={(e) => setModeFilter(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-[#1d70b8] focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                        <option value="All Modes">All Modes</option>
                        <option value="Small Value Procurement">Small Value Procurement</option>
                        <option value="Public Bidding">Public Bidding</option>
                        <option value="Shopping">Shopping</option>
                    </select>

                    <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold text-slate-500">From</span>
                        <input
                            type="date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                            className="rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        />
                        <span className="text-[11px] font-semibold text-slate-500">To</span>
                        <input
                            type="date"
                            value={toDate}
                            onChange={(e) => setToDate(e.target.value)}
                            className="rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        />
                    </div>

                    {(searchText || modeFilter !== 'All Modes' || fromDate || toDate) && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchText('');
                                setModeFilter('All Modes');
                                setFromDate('');
                                setToDate('');
                            }}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Reset
                        </button>
                    )}
                </div>

                {/* Clean Modern Editable RFQ Table with 3-Dots Action Menu */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-slate-200 bg-[#0b2b4c] text-[11px] font-bold tracking-wider text-white uppercase dark:border-white/10">
                                <tr>
                                    <th className="px-3.5 py-3.5 whitespace-nowrap">PR No.</th>
                                    <th className="px-3.5 py-3.5">Department / Section</th>
                                    <th className="px-3.5 py-3.5 whitespace-nowrap">Date Prepared</th>
                                    <th className="px-3.5 py-3.5 whitespace-nowrap">Opening Date</th>
                                    <th className="px-3.5 py-3.5 whitespace-nowrap">Procurement Mode</th>
                                    <th className="px-3.5 py-3.5 whitespace-nowrap">BAC Reso</th>
                                    <th className="px-3.5 py-3.5 whitespace-nowrap">PO Date</th>
                                    <th className="px-3.5 py-3.5 whitespace-nowrap">Term (Days)</th>
                                    <th className="px-3.5 py-3.5 whitespace-nowrap">Status</th>
                                    <th className="px-3.5 py-3.5 text-right whitespace-nowrap">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {filteredRows.map((row) => {
                                    const rowActions = [
                                        {
                                            label: 'Save RFQ Changes',
                                            icon: <Save className="h-3.5 w-3.5" />,
                                            variant: 'success' as const,
                                            onClick: () => handleSaveRfq(row),
                                        },
                                        {
                                            label: 'View / Edit Workflow Status',
                                            icon: <Edit className="h-3.5 w-3.5" />,
                                            variant: 'primary' as const,
                                            onClick: () => setEditModalRfq(row),
                                        },
                                        {
                                            label: 'Print Official RFQ Form',
                                            icon: <Printer className="h-3.5 w-3.5" />,
                                            onClick: () => setPrintRfq(row),
                                        },
                                    ];

                                    return (
                                        <tr
                                            key={row.id}
                                            className="transition-colors hover:bg-slate-50/90 dark:hover:bg-white/5"
                                        >
                                            <td className="px-3.5 py-3 font-mono font-extrabold text-[#1d70b8] whitespace-nowrap dark:text-sky-400">
                                                {row.pr_no}
                                            </td>
                                            <td className="px-3.5 py-3">
                                                <div className="max-w-[180px] truncate font-bold text-slate-900 dark:text-white">
                                                    {row.department}
                                                </div>
                                                <div className="max-w-[180px] truncate text-[11px] text-slate-500 dark:text-slate-400">
                                                    {row.section}
                                                </div>
                                            </td>
                                            <td className="px-3.5 py-3">
                                                <input
                                                    type="date"
                                                    value={row.rfq_date_prepared || '2026-10-29'}
                                                    onChange={(e) =>
                                                        updateRowField(
                                                            row.id,
                                                            'rfq_date_prepared',
                                                            e.target.value
                                                        )
                                                    }
                                                    className="w-[122px] rounded-lg border border-slate-200 bg-slate-50/80 px-2 py-1.5 text-[11px] font-medium focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800"
                                                />
                                            </td>
                                            <td className="px-3.5 py-3">
                                                <input
                                                    type="date"
                                                    value={row.rfq_date_opening || '2026-11-05'}
                                                    onChange={(e) =>
                                                        updateRowField(
                                                            row.id,
                                                            'rfq_date_opening',
                                                            e.target.value
                                                        )
                                                    }
                                                    className="w-[122px] rounded-lg border border-slate-200 bg-slate-50/80 px-2 py-1.5 text-[11px] font-medium focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800"
                                                />
                                            </td>
                                            <td className="px-3.5 py-3">
                                                <select
                                                    value={row.rfq_mode || 'Small Value Procurement'}
                                                    onChange={(e) =>
                                                        updateRowField(
                                                            row.id,
                                                            'rfq_mode',
                                                            e.target.value
                                                        )
                                                    }
                                                    className="w-[145px] rounded-lg border border-slate-200 bg-slate-50/80 px-2 py-1.5 text-[11px] font-semibold focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800"
                                                >
                                                    <option value="Small Value Procurement">
                                                        Small Value Procurement
                                                    </option>
                                                    <option value="Public Bidding">
                                                        Public Bidding
                                                    </option>
                                                    <option value="Shopping">Shopping</option>
                                                </select>
                                            </td>
                                            <td className="px-3.5 py-3">
                                                <input
                                                    type="text"
                                                    value={row.bac_resolution || ''}
                                                    onChange={(e) =>
                                                        updateRowField(
                                                            row.id,
                                                            'bac_resolution',
                                                            e.target.value
                                                        )
                                                    }
                                                    className="w-[70px] rounded-lg border border-slate-200 bg-slate-50/80 px-2 py-1.5 text-[11px] font-mono font-bold focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800"
                                                />
                                            </td>
                                            <td className="px-3.5 py-3">
                                                <input
                                                    type="date"
                                                    value={row.po_date || '2026-11-05'}
                                                    onChange={(e) =>
                                                        updateRowField(
                                                            row.id,
                                                            'po_date',
                                                            e.target.value
                                                        )
                                                    }
                                                    className="w-[122px] rounded-lg border border-slate-200 bg-slate-50/80 px-2 py-1.5 text-[11px] font-medium focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800"
                                                />
                                            </td>
                                            <td className="px-3.5 py-3">
                                                <input
                                                    type="text"
                                                    value={row.delivery_term || '7'}
                                                    onChange={(e) =>
                                                        updateRowField(
                                                            row.id,
                                                            'delivery_term',
                                                            e.target.value
                                                        )
                                                    }
                                                    className="w-[50px] rounded-lg border border-slate-200 bg-slate-50/80 px-2 py-1.5 text-center text-[11px] font-bold focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800"
                                                />
                                            </td>
                                            <td className="px-3.5 py-3 whitespace-nowrap">
                                                <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
                                                    {row.rfq_status || 'Awaiting Quotations'}
                                                </span>
                                            </td>
                                            <td className="px-3.5 py-3 text-right whitespace-nowrap">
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

            {/* View/Edit RFQ Modal */}
            {editModalRfq && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-xs shadow-2xl dark:border-white/10 dark:bg-[#0c243d]">
                        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                            View / Edit RFQ — PR #{editModalRfq.pr_no}
                        </h3>
                        <p className="mt-1 text-slate-500 dark:text-slate-400">
                            {editModalRfq.description}
                        </p>

                        <div className="mt-4 space-y-3">
                            <div>
                                <label className="mb-1.5 block font-bold text-slate-700 dark:text-slate-300">
                                    RFQ Workflow Status
                                </label>
                                <select
                                    value={editModalRfq.rfq_status}
                                    onChange={(e) =>
                                        setEditModalRfq({
                                            ...editModalRfq,
                                            rfq_status: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-semibold dark:border-slate-700 dark:bg-slate-800"
                                >
                                    <option value="Awaiting Quotations">
                                        Awaiting Quotations
                                    </option>
                                    <option value="Ready for Abstract">
                                        Transmit to Abstract of Quotation (Ready for Abstract)
                                    </option>
                                </select>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-white/10">
                            <button
                                type="button"
                                onClick={() => setEditModalRfq(null)}
                                className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    handleSaveRfq(editModalRfq);
                                    setEditModalRfq(null);
                                }}
                                className="rounded-xl bg-[#15803d] px-4 py-2 font-extrabold text-white hover:bg-[#16a34a]"
                            >
                                Save &amp; Update Status
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Print RFQ Official Form Modal */}
            {printRfq && (
                <PrintDocumentModal
                    isOpen={true}
                    onClose={() => setPrintRfq(null)}
                    title="REQUEST FOR QUOTATION (RFQ)"
                    subtitle={`Mode of Procurement: ${printRfq.rfq_mode} • BAC Resolution No. ${printRfq.bac_resolution}`}
                    referenceNo={`PR No. ${printRfq.pr_no}`}
                    department={printRfq.department}
                    date={printRfq.rfq_date_prepared}
                >
                    <div className="space-y-4 text-xs">
                        <p>
                            Please quote your lowest price on the item(s) listed below, subject
                            to the General Conditions, stating the shortest time of delivery (
                            <strong>{printRfq.delivery_term} calendar days</strong>) and submit
                            your quotation duly signed by your representative not later than the
                            Opening Date on <strong>{printRfq.rfq_date_opening}</strong>.
                        </p>
                        <table className="w-full border-collapse border border-gray-400">
                            <thead>
                                <tr className="bg-gray-100">
                                    <th className="border border-gray-400 p-2">Item Description</th>
                                    <th className="border border-gray-400 p-2 text-center">Qty</th>
                                    <th className="border border-gray-400 p-2 text-center">Unit</th>
                                    <th className="border border-gray-400 p-2 text-right">
                                        ABC Unit Cost
                                    </th>
                                    <th className="border border-gray-400 p-2 text-right">
                                        Quoted Unit Price
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {(printRfq.items || []).map((item) => (
                                    <tr key={item.id}>
                                        <td className="border border-gray-400 p-2">
                                            {item.item_description}
                                        </td>
                                        <td className="border border-gray-400 p-2 text-center">
                                            {item.qty}
                                        </td>
                                        <td className="border border-gray-400 p-2 text-center">
                                            {item.unit}
                                        </td>
                                        <td className="border border-gray-400 p-2 text-right">
                                            ₱{Number(item.unit_cost).toFixed(2)}
                                        </td>
                                        <td className="border border-gray-400 p-2 text-right text-gray-400">
                                            _____________
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </PrintDocumentModal>
            )}
        </>
    );
}
