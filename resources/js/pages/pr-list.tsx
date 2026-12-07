import { Head, router } from '@inertiajs/react';
import {
    CheckCircle,
    Download,
    Eye,
    FileText,
    Printer,
    RotateCcw,
    Search,
    Trash2,
    Undo2,
} from 'lucide-react';
import React, { useState } from 'react';
import { confirmAction, showFeedback } from '@/components/action-feedback';
import { PrintDocumentModal } from '@/components/print-document-modal';
import { RowActionsMenu } from '@/components/row-actions-menu';

interface PrRecord {
    id: number;
    pr_no: string;
    department: string;
    section: string;
    control_no: string;
    requested_by: string;
    status: string;
    description: string;
    purpose: string;
    total_amount: number;
    dated: string;
    deleted_at?: string;
    bac_resolution?: string;
    items?: Array<{
        id: number;
        item_description: string;
        qty: number;
        unit: string;
        unit_cost: number;
        amount: number;
    }>;
}

export default function PrList({
    purchaseRequests = [],
    trashedRequests = [],
}: {
    purchaseRequests: PrRecord[];
    trashedRequests?: PrRecord[];
}) {
    const [activeTab, setActiveTab] = useState<'active' | 'trash'>('active');
    const [searchInput, setSearchInput] = useState('');
    const [statusFilter, setStatusFilter] = useState('All Status');
    const [activeModalPr, setActiveModalPr] = useState<PrRecord | null>(null);
    const [modalMode, setModalMode] = useState<'view' | 'print' | 'reso'>('view');

    const filteredPrs = purchaseRequests.filter((pr) => {
        const query = searchInput.trim().toLowerCase();
        const matchSearch =
            !query ||
            pr.pr_no.toLowerCase().includes(query) ||
            pr.department.toLowerCase().includes(query) ||
            (pr.section || '').toLowerCase().includes(query) ||
            (pr.requested_by || '').toLowerCase().includes(query) ||
            pr.description.toLowerCase().includes(query) ||
            (pr.control_no || '').toLowerCase().includes(query);

        const matchStatus =
            statusFilter === 'All Status' || pr.status === statusFilter;

        return matchSearch && matchStatus;
    });

    const filteredTrashedPrs = trashedRequests.filter((pr) => {
        const query = searchInput.trim().toLowerCase();
        return (
            !query ||
            pr.pr_no.toLowerCase().includes(query) ||
            pr.department.toLowerCase().includes(query) ||
            (pr.section || '').toLowerCase().includes(query) ||
            (pr.requested_by || '').toLowerCase().includes(query) ||
            pr.description.toLowerCase().includes(query)
        );
    });

    const handleClear = () => {
        setSearchInput('');
        setStatusFilter('All Status');
        showFeedback('Search and status filters cleared.', 'info');
    };

    const handleApprove = (id: number) => {
        router.post(`/pr/${id}/approve`, {}, { preserveScroll: true });
    };

    const handleDeletePr = (pr: PrRecord) => {
        confirmAction({
            title: 'Move PR to Trash (Soft Delete)',
            message: `Are you sure you want to soft-delete Purchase Request #${pr.pr_no} (${pr.department})? It will NOT be deleted from the database and can be retrieved back from Trash anytime.`,
            confirmText: 'Yes, Move to Trash',
            variant: 'danger',
            onConfirm: () => {
                router.delete(`/pr/${pr.id}`, {
                    preserveScroll: true,
                    onSuccess: () => {
                        showFeedback(`Purchase Request #${pr.pr_no} soft-deleted. You can retrieve it anytime from Trash.`, 'info');
                    },
                });
            },
        });
    };

    const handleRestorePr = (pr: PrRecord) => {
        confirmAction({
            title: 'Retrieve / Restore Purchase Request',
            message: `Are you sure you want to restore Purchase Request #${pr.pr_no} (${pr.department}) back to the active list?`,
            confirmText: 'Yes, Restore PR',
            variant: 'primary',
            onConfirm: () => {
                router.post(`/pr/${pr.id}/restore`, {}, {
                    preserveScroll: true,
                    onSuccess: () => {
                        showFeedback(`Purchase Request #${pr.pr_no} restored back to active database records.`, 'success');
                    },
                });
            },
        });
    };

    const handleRestoreAll = () => {
        confirmAction({
            title: 'Restore All Soft-Deleted PRs',
            message: `Are you sure you want to restore all ${trashedRequests.length} soft-deleted Purchase Requests back to the active list?`,
            confirmText: 'Yes, Restore All',
            variant: 'primary',
            onConfirm: () => {
                router.post('/pr/restore-all', {}, {
                    preserveScroll: true,
                    onSuccess: () => {
                        showFeedback('All soft-deleted Purchase Requests have been retrieved and restored.', 'success');
                    },
                });
            },
        });
    };

    const handleExportCsv = () => {
        confirmAction({
            title: 'Export Purchase Requests (CSV)',
            message: `Are you sure you want to export ${filteredPrs.length} Purchase Request(s) to a CSV file?`,
            confirmText: 'Yes, Export CSV',
            variant: 'primary',
            successMessage: `Exported ${filteredPrs.length} Purchase Requests to CSV.`,
            onConfirm: () => {
                const headers = [
                    'PR No.',
                    'Department',
                    'Section',
                    'Control No.',
                    'Requested By',
                    'Status',
                    'Description',
                    'Amount',
                    'Created',
                ];
                const rows = filteredPrs.map((pr) => [
                    pr.pr_no,
                    `"${pr.department}"`,
                    `"${pr.section || ''}"`,
                    pr.control_no || '',
                    `"${pr.requested_by}"`,
                    pr.status,
                    `"${pr.description.replace(/"/g, '""')}"`,
                    pr.total_amount,
                    pr.dated,
                ]);
                const csv = [
                    headers.join(','),
                    ...rows.map((r) => r.join(',')),
                ].join('\n');
                const blob = new Blob([csv], {
                    type: 'text/csv;charset=utf-8;',
                });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute(
                    'download',
                    'digos_lgu_purchase_requests.csv',
                );
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            },
        });
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'Pending Approval':
                return {
                    badge: 'border-amber-300 bg-amber-50 text-amber-800',
                    dot: 'bg-amber-500',
                };
            case 'Completed PO':
                return {
                    badge: 'border-emerald-300 bg-emerald-50 text-emerald-800',
                    dot: 'bg-emerald-600',
                };
            case 'Endorsed for PO':
                return {
                    badge: 'border-blue-300 bg-blue-50 text-[#1d70b8]',
                    dot: 'bg-[#1d70b8]',
                };
            case 'Ready for Abstract':
                return {
                    badge: 'border-indigo-300 bg-indigo-50 text-indigo-800',
                    dot: 'bg-indigo-600',
                };
            default:
                return {
                    badge: 'border-sky-300 bg-sky-50 text-sky-800',
                    dot: 'bg-sky-600',
                };
        }
    };

    return (
        <>
            <Head title="Submitted Purchase Requests" />

            <div className="space-y-4">
                {/* Elevated Header & Search Filter Card */}
                <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                        <h1 className="text-lg font-bold tracking-tight text-slate-900">
                            Submitted Purchase Requests
                        </h1>
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                            Showing {filteredPrs.length} of {purchaseRequests.length} requests
                        </span>
                    </div>

                    <div className="space-y-3">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                            <div className="md:col-span-8">
                                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                    Search
                                </label>
                                <div className="relative">
                                    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="text"
                                        value={searchInput}
                                        onChange={(e) => setSearchInput(e.target.value)}
                                        placeholder="Search PR No., Department, Section, Requested By, Description"
                                        className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3.5 pl-10 text-xs text-slate-900 placeholder:text-slate-400 transition focus:border-[#1d70b8] focus:ring-2 focus:ring-[#1d70b8]/15 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="md:col-span-4">
                                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                    Status
                                </label>
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition focus:border-[#1d70b8] focus:ring-2 focus:ring-[#1d70b8]/15 focus:outline-none"
                                >
                                    <option value="All Status">All Status</option>
                                    <option value="Pending Approval">Pending Approval</option>
                                    <option value="Awaiting Quotations">Awaiting Quotations</option>
                                    <option value="Ready for Abstract">Ready for Abstract</option>
                                    <option value="Endorsed for PO">Endorsed for PO</option>
                                    <option value="Completed PO">Completed PO</option>
                                </select>
                            </div>
                        </div>

                        {/* Action Buttons Row: Clear, Export CSV */}
                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            <button
                                type="button"
                                onClick={handleClear}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                                <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
                                Clear
                            </button>
                            <button
                                type="button"
                                onClick={handleExportCsv}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                                <Download className="h-3.5 w-3.5 text-emerald-600" />
                                Export CSV
                            </button>
                        </div>
                    </div>
                </div>

                {/* Enhanced Table Card with Active vs Trash Tabs */}
                <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs">
                    {/* Active vs Trash / Archive Navigation Tabs */}
                    <div className="flex flex-wrap items-center justify-between border-b border-slate-200 px-4 pt-1">
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setActiveTab('active')}
                                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition ${
                                    activeTab === 'active'
                                        ? 'border-[#1d70b8] text-[#1d70b8]'
                                        : 'border-transparent text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                <span>Active Purchase Requests</span>
                                <span
                                    className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                                        activeTab === 'active'
                                            ? 'bg-blue-100 text-[#1d70b8]'
                                            : 'bg-slate-100 text-slate-600'
                                    }`}
                                >
                                    {purchaseRequests.length}
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveTab('trash')}
                                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition ${
                                    activeTab === 'trash'
                                        ? 'border-red-600 text-red-600'
                                        : 'border-transparent text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Trash / Archive (Soft Deleted)</span>
                                {trashedRequests.length > 0 && (
                                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10.5px] font-bold text-red-700">
                                        {trashedRequests.length}
                                    </span>
                                )}
                            </button>
                        </div>

                        {activeTab === 'trash' && trashedRequests.length > 0 && (
                            <button
                                type="button"
                                onClick={handleRestoreAll}
                                className="my-1.5 inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                                Restore All from Database
                            </button>
                        )}
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr>
                                    <th className="px-3 py-3 whitespace-nowrap">
                                        PR No.
                                    </th>
                                    <th className="px-2.5 py-3">
                                        Department
                                    </th>
                                    <th className="px-2.5 py-3">
                                        Section
                                    </th>
                                    <th className="px-2.5 py-3 whitespace-nowrap">
                                        Control No.
                                    </th>
                                    <th className="px-2.5 py-3">
                                        Requested By
                                    </th>
                                    <th className="px-2.5 py-3 whitespace-nowrap">
                                        Status
                                    </th>
                                    <th className="px-3 py-3">
                                        Description
                                    </th>
                                    <th className="px-2.5 py-3 text-right whitespace-nowrap">
                                        Amount
                                    </th>
                                    <th className="px-2.5 py-3 whitespace-nowrap">
                                        {activeTab === 'active' ? 'Created' : 'Soft Deleted'}
                                    </th>
                                    <th className="px-3 py-3 text-right whitespace-nowrap">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200/80">
                                {activeTab === 'active' ? (
                                    filteredPrs.length === 0 ? (
                                        <tr>
                                            <td colSpan={10} className="px-4 py-8 text-center text-xs text-slate-500">
                                                No active purchase requests match your search filter.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredPrs.map((pr) => {
                                            const statusStyle = getStatusBadge(pr.status);
                                            const rowActions = [
                                                {
                                                    label: 'View',
                                                    icon: <Eye className="h-3.5 w-3.5" />,
                                                    variant: 'primary' as const,
                                                    onClick: () => {
                                                        setActiveModalPr(pr);
                                                        setModalMode('view');
                                                    },
                                                },
                                                {
                                                    label: 'Print',
                                                    icon: <Printer className="h-3.5 w-3.5" />,
                                                    onClick: () => {
                                                        setActiveModalPr(pr);
                                                        setModalMode('print');
                                                    },
                                                },
                                                {
                                                    label: 'PR Reso Print',
                                                    icon: <FileText className="h-3.5 w-3.5" />,
                                                    onClick: () => {
                                                        setActiveModalPr(pr);
                                                        setModalMode('reso');
                                                    },
                                                },
                                                ...(pr.status === 'Pending Approval'
                                                    ? [
                                                        {
                                                            label: 'Approve PR',
                                                            icon: (
                                                                <CheckCircle className="h-3.5 w-3.5" />
                                                            ),
                                                            variant: 'success' as const,
                                                            confirmTitle: 'Approve Purchase Request',
                                                            confirmMessage: `Are you sure you want to approve Purchase Request #${pr.pr_no} (${pr.department})?`,
                                                            confirmText: 'Yes, Approve PR',
                                                            successMessage: `Purchase Request #${pr.pr_no} has been approved.`,
                                                            onClick: () => handleApprove(pr.id),
                                                        },
                                                    ]
                                                    : []),
                                                {
                                                    label: 'Delete PR (Soft Delete)',
                                                    icon: <Trash2 className="h-3.5 w-3.5" />,
                                                    variant: 'danger' as const,
                                                    confirmTitle: 'Move PR to Trash (Soft Delete)',
                                                    confirmMessage: `Are you sure you want to soft-delete Purchase Request #${pr.pr_no} (${pr.department})? It will not be removed from the database and can be retrieved back anytime.`,
                                                    confirmText: 'Yes, Move to Trash',
                                                    onClick: () => handleDeletePr(pr),
                                                },
                                            ];

                                            return (
                                                <tr
                                                    key={pr.id}
                                                    className="align-middle transition-colors hover:bg-blue-50/30"
                                                >
                                                    <td className="px-3 py-3 whitespace-nowrap">
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setActiveModalPr(pr);
                                                                setModalMode('view');
                                                            }}
                                                            className="rounded-md bg-blue-50 px-2 py-1 font-mono text-[11.5px] font-bold text-[#1d70b8] transition hover:bg-blue-100"
                                                        >
                                                            {pr.pr_no}
                                                        </button>
                                                    </td>
                                                    <td className="max-w-[140px] px-2.5 py-3 text-[11px] leading-snug font-semibold text-slate-800 uppercase">
                                                        {pr.department}
                                                    </td>
                                                    <td className="max-w-[100px] px-2.5 py-3 text-[11px] leading-snug font-medium text-slate-600 uppercase">
                                                        {pr.section || '—'}
                                                    </td>
                                                    <td className="px-2.5 py-3 whitespace-nowrap">
                                                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                                                            {pr.control_no || '—'}
                                                        </span>
                                                    </td>
                                                    <td className="max-w-[105px] px-2.5 py-3 text-[11.5px] font-medium text-slate-700">
                                                        {pr.requested_by}
                                                    </td>
                                                    <td className="px-2.5 py-3 whitespace-nowrap">
                                                        <span
                                                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-bold ${statusStyle.badge}`}
                                                        >
                                                            <span
                                                                className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`}
                                                            />
                                                            {pr.status}
                                                        </span>
                                                    </td>
                                                    <td className="min-w-[200px] max-w-[280px] px-3 py-3 text-[11.5px] leading-relaxed text-slate-700">
                                                        {pr.description}
                                                    </td>
                                                    <td className="px-2.5 py-3 text-right font-mono text-[11.5px] font-bold text-slate-900 whitespace-nowrap">
                                                        ₱{' '}
                                                        {Number(pr.total_amount).toLocaleString(
                                                            'en-US',
                                                            {
                                                                minimumFractionDigits: 2,
                                                                maximumFractionDigits: 2,
                                                            },
                                                        )}
                                                    </td>
                                                    <td className="px-2.5 py-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                                                        {pr.dated}
                                                    </td>
                                                    <td className="px-3 py-3 text-right whitespace-nowrap">
                                                        <RowActionsMenu actions={rowActions} />
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )
                                ) : (
                                    filteredTrashedPrs.length === 0 ? (
                                        <tr>
                                            <td colSpan={10} className="px-4 py-12 text-center text-xs text-slate-500">
                                                <div className="mx-auto flex max-w-sm flex-col items-center justify-center space-y-2">
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                                        <Trash2 className="h-5 w-5" />
                                                    </div>
                                                    <p className="font-semibold text-slate-700">Trash is currently empty</p>
                                                    <p className="text-[11px] text-slate-500">
                                                        When a Purchase Request is deleted, it is preserved in the database via Soft Delete and will appear here so you can retrieve it anytime.
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredTrashedPrs.map((pr) => (
                                            <tr
                                                key={pr.id}
                                                className="align-middle bg-red-50/20 transition-colors hover:bg-amber-50/30"
                                            >
                                                <td className="px-3 py-3 whitespace-nowrap">
                                                    <span className="font-mono text-[11.5px] font-bold text-slate-600 line-through">
                                                        {pr.pr_no}
                                                    </span>
                                                </td>
                                                <td className="max-w-[140px] px-2.5 py-3 text-[11px] leading-snug font-semibold text-slate-700 uppercase">
                                                    {pr.department}
                                                </td>
                                                <td className="max-w-[100px] px-2.5 py-3 text-[11px] leading-snug font-medium text-slate-500 uppercase">
                                                    {pr.section || '—'}
                                                </td>
                                                <td className="px-2.5 py-3 whitespace-nowrap">
                                                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                                                        {pr.control_no || '—'}
                                                    </span>
                                                </td>
                                                <td className="max-w-[105px] px-2.5 py-3 text-[11.5px] font-medium text-slate-600">
                                                    {pr.requested_by}
                                                </td>
                                                <td className="px-2.5 py-3 whitespace-nowrap">
                                                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10.5px] font-bold text-amber-800">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                                                        Soft-Deleted (In DB)
                                                    </span>
                                                </td>
                                                <td className="min-w-[200px] max-w-[280px] px-3 py-3 text-[11.5px] leading-relaxed text-slate-600">
                                                    {pr.description}
                                                </td>
                                                <td className="px-2.5 py-3 text-right font-mono text-[11.5px] font-semibold text-slate-700 whitespace-nowrap">
                                                    ₱{' '}
                                                    {Number(pr.total_amount).toLocaleString(
                                                        'en-US',
                                                        {
                                                            minimumFractionDigits: 2,
                                                            maximumFractionDigits: 2,
                                                        },
                                                    )}
                                                </td>
                                                <td className="px-2.5 py-3 font-mono text-[11px] text-amber-800 whitespace-nowrap">
                                                    {pr.deleted_at ? new Date(pr.deleted_at).toLocaleString() : 'Preserved in DB'}
                                                </td>
                                                <td className="px-3 py-3 text-right whitespace-nowrap">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRestorePr(pr)}
                                                        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-2.5 py-1.5 text-xs font-bold text-[#1d70b8] transition shadow-xs hover:bg-blue-50"
                                                    >
                                                        <RotateCcw className="h-3.5 w-3.5 text-[#1d70b8]" />
                                                        Retrieve &amp; Restore
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Print / View / PR Resolution Modal */}
            {activeModalPr && (
                <PrintDocumentModal
                    isOpen={true}
                    onClose={() => setActiveModalPr(null)}
                    title={
                        modalMode === 'reso'
                            ? `BAC RESOLUTION NO. ${activeModalPr.bac_resolution || activeModalPr.pr_no}`
                            : 'PURCHASE REQUEST (APPENDIX 60)'
                    }
                    subtitle={
                        modalMode === 'reso'
                            ? 'Resolution Recommending Mode of Procurement (Small Value Procurement under Sec. 53.9 of RA 9184)'
                            : `Control No.: ${activeModalPr.control_no} • Section: ${activeModalPr.section}`
                    }
                    referenceNo={`PR No. ${activeModalPr.pr_no}`}
                    department={activeModalPr.department}
                    date={activeModalPr.dated}
                >
                    {modalMode === 'reso' ? (
                        <div className="space-y-3 text-xs leading-relaxed">
                            <p>
                                <strong>WHEREAS,</strong> the{' '}
                                <strong>{activeModalPr.department}</strong> submitted Purchase
                                Request No. <strong>{activeModalPr.pr_no}</strong> for the{' '}
                                <em>&ldquo;{activeModalPr.description}&rdquo;</em> with an
                                Approved Budget for the Contract (ABC) of{' '}
                                <strong>
                                    ₱
                                    {Number(activeModalPr.total_amount).toLocaleString(
                                        'en-US',
                                        {
                                            minimumFractionDigits: 2,
                                        },
                                    )}
                                </strong>
                                ;
                            </p>
                            <p>
                                <strong>WHEREAS,</strong> the amount falls within the threshold
                                for Negotiated Procurement — Small Value Procurement (Section 53.9)
                                of the 2016 Revised IRR of Republic Act No. 9184;
                            </p>
                            <p>
                                <strong>NOW, THEREFORE,</strong> we, the Members of the Bids and
                                Awards Committee of the City Government of Digos, hereby RESOLVE
                                to recommend Small Value Procurement for PR No.{' '}
                                {activeModalPr.pr_no}.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <table className="w-full border-collapse border border-gray-400 text-xs">
                                <thead>
                                    <tr className="bg-gray-100">
                                        <th className="border border-gray-400 p-2 text-center">
                                            Unit
                                        </th>
                                        <th className="border border-gray-400 p-2 text-left">
                                            Item Description
                                        </th>
                                        <th className="border border-gray-400 p-2 text-center">
                                            Qty
                                        </th>
                                        <th className="border border-gray-400 p-2 text-right">
                                            Unit Cost
                                        </th>
                                        <th className="border border-gray-400 p-2 text-right">
                                            Total Cost
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(activeModalPr.items || []).map((item) => (
                                        <tr key={item.id}>
                                            <td className="border border-gray-400 p-2 text-center">
                                                {item.unit}
                                            </td>
                                            <td className="border border-gray-400 p-2">
                                                {item.item_description}
                                            </td>
                                            <td className="border border-gray-400 p-2 text-center">
                                                {item.qty}
                                            </td>
                                            <td className="border border-gray-400 p-2 text-right">
                                                ₱{Number(item.unit_cost).toFixed(2)}
                                            </td>
                                            <td className="border border-gray-400 p-2 text-right font-semibold">
                                                ₱{Number(item.amount).toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot>
                                    <tr className="bg-gray-50 font-bold">
                                        <td
                                            colSpan={4}
                                            className="border border-gray-400 p-2 text-right"
                                        >
                                            TOTAL APPROVED BUDGET (ABC):
                                        </td>
                                        <td className="border border-gray-400 p-2 text-right">
                                            ₱
                                            {Number(activeModalPr.total_amount).toLocaleString(
                                                'en-US',
                                                { minimumFractionDigits: 2 },
                                            )}
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                            <div className="rounded border border-gray-300 bg-gray-50 p-3 text-xs">
                                <strong>Purpose:</strong>{' '}
                                {activeModalPr.purpose || activeModalPr.description}
                            </div>
                        </div>
                    )}
                </PrintDocumentModal>
            )}
        </>
    );
}
