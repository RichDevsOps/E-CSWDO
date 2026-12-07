import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Edit, Plus, RotateCcw, Search, Trash2, Truck } from 'lucide-react';
import { confirmAction, showFeedback } from '@/components/action-feedback';
import { RowActionsMenu } from '@/components/row-actions-menu';

interface SupplierRow {
    id: number;
    name: string;
    contact: string;
    email: string;
    phone: string;
    tin_number: string;
    address?: string;
    deleted_at?: string;
}

export default function SuppliersList({
    suppliers = [],
    trashedSuppliers = [],
}: {
    suppliers: SupplierRow[];
    trashedSuppliers?: SupplierRow[];
}) {
    const [activeTab, setActiveTab] = useState<'active' | 'trash'>('active');
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<SupplierRow | null>(null);

    const [name, setName] = useState('');
    const [contact, setContact] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [tinNumber, setTinNumber] = useState('');

    const filtered = suppliers.filter(
        (s) =>
            !search ||
            s.name.toLowerCase().includes(search.toLowerCase()) ||
            s.contact.toLowerCase().includes(search.toLowerCase()) ||
            s.tin_number.toLowerCase().includes(search.toLowerCase())
    );

    const filteredTrashed = trashedSuppliers.filter(
        (s) =>
            !search ||
            s.name.toLowerCase().includes(search.toLowerCase()) ||
            s.contact.toLowerCase().includes(search.toLowerCase()) ||
            s.tin_number.toLowerCase().includes(search.toLowerCase())
    );

    const openAdd = () => {
        setEditing(null);
        setName('');
        setContact('');
        setEmail('');
        setPhone('');
        setTinNumber('');
        setShowModal(true);
    };

    const openEdit = (s: SupplierRow) => {
        setEditing(s);
        setName(s.name);
        setContact(s.contact);
        setEmail(s.email);
        setPhone(s.phone);
        setTinNumber(s.tin_number);
        setShowModal(true);
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        confirmAction({
            title: editing ? 'Update Supplier Details' : 'Register New Supplier',
            message: `Are you sure you want to ${editing ? 'update' : 'register'} supplier "${name}"?`,
            confirmText: editing ? 'Yes, Save Changes' : 'Yes, Register Supplier',
            variant: 'primary',
            successMessage: editing
                ? `Updated supplier "${name}".`
                : `Registered supplier "${name}".`,
            onConfirm: () => {
                if (editing) {
                    router.put(
                        `/suppliers/${editing.id}`,
                        { name, contact, email, phone, tin_number: tinNumber },
                        { onSuccess: () => setShowModal(false) },
                    );
                } else {
                    router.post(
                        '/suppliers',
                        { name, contact, email, phone, tin_number: tinNumber },
                        { onSuccess: () => setShowModal(false) },
                    );
                }
            },
        });
    };

    const handleDelete = (s: SupplierRow) => {
        confirmAction({
            title: 'Delete Supplier (Soft Delete)',
            message: `Are you sure you want to delete supplier "${s.name}"? This record will be soft-deleted in the database and can be retrieved back from Trash anytime.`,
            confirmText: 'Yes, Move to Trash',
            variant: 'danger',
            onConfirm: () => {
                router.delete(`/suppliers/${s.id}`, {
                    preserveScroll: true,
                    onSuccess: () => {
                        showFeedback(`Supplier "${s.name}" soft-deleted. You can retrieve it back anytime.`, 'info');
                    },
                });
            },
        });
    };

    const handleRestore = (s: SupplierRow) => {
        confirmAction({
            title: 'Restore Supplier',
            message: `Are you sure you want to restore supplier "${s.name}" back to the active list?`,
            confirmText: 'Yes, Restore Supplier',
            variant: 'primary',
            onConfirm: () => {
                router.post(`/suppliers/${s.id}/restore`, {}, {
                    preserveScroll: true,
                    onSuccess: () => {
                        showFeedback(`Supplier "${s.name}" retrieved and restored to active database records.`, 'success');
                    },
                });
            },
        });
    };

    return (
        <>
            <Head title="Registered Suppliers" />

            <div className="space-y-5">
                {/* Clean Modern Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="flex items-center gap-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0b2b4c] text-[#fde047] shadow-xs">
                            <Truck className="h-5 w-5" />
                        </div>
                        <div>
                            <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                                Accredited Suppliers Registry
                            </h1>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Manage accredited LGU suppliers, contact representatives, and TIN registrations.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={openAdd}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#15803d] px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#16a34a]"
                    >
                        <Plus className="h-4 w-4 text-[#fde047]" />
                        Add New Supplier
                    </button>
                </div>

                {/* Search Input */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="relative max-w-md">
                        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search suppliers by Name, Contact Person, or TIN Number..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3.5 pl-10 text-xs text-slate-900 transition focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800/80 dark:text-white"
                        />
                    </div>
                </div>

                {/* Suppliers Table with Active vs Trash Tabs */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="flex items-center gap-2 border-b border-slate-200 px-4 pt-2 dark:border-white/10">
                        <button
                            type="button"
                            onClick={() => setActiveTab('active')}
                            className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition ${
                                activeTab === 'active'
                                    ? 'border-[#1d70b8] text-[#1d70b8] dark:border-sky-400 dark:text-sky-400'
                                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                            }`}
                        >
                            <span>Active Suppliers</span>
                            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10.5px] font-bold text-[#1d70b8] dark:bg-blue-900/40 dark:text-sky-300">
                                {suppliers.length}
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('trash')}
                            className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition ${
                                activeTab === 'trash'
                                    ? 'border-red-600 text-red-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                            }`}
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Trash / Archive (Soft Deleted)</span>
                            {trashedSuppliers.length > 0 && (
                                <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10.5px] font-bold text-red-700">
                                    {trashedSuppliers.length}
                                </span>
                            )}
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-slate-200 bg-[#0b2b4c] text-[11px] font-bold tracking-wider text-white uppercase dark:border-white/10">
                                <tr>
                                    <th className="px-4 py-3.5">Company / Supplier Name</th>
                                    <th className="px-4 py-3.5">Contact Person</th>
                                    <th className="px-4 py-3.5">Official Email</th>
                                    <th className="px-4 py-3.5">Phone</th>
                                    <th className="px-4 py-3.5">TIN Number</th>
                                    <th className="px-4 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {activeTab === 'active' ? (
                                    filtered.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-4 py-8 text-center text-xs text-slate-500">
                                                No suppliers match your search query.
                                            </td>
                                        </tr>
                                    ) : (
                                        filtered.map((s) => (
                                            <tr
                                                key={s.id}
                                                className="transition-colors hover:bg-slate-50/90 dark:hover:bg-white/5"
                                            >
                                                <td className="px-4 py-3.5 font-extrabold text-slate-900 dark:text-white">
                                                    {s.name}
                                                </td>
                                                <td className="px-4 py-3.5 font-medium text-slate-700 dark:text-slate-200">
                                                    {s.contact}
                                                </td>
                                                <td className="px-4 py-3.5 font-semibold text-[#1d70b8] dark:text-sky-400">
                                                    {s.email}
                                                </td>
                                                <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                                                    {s.phone}
                                                </td>
                                                <td className="px-4 py-3.5 font-mono font-bold text-slate-800 dark:text-slate-200">
                                                    {s.tin_number}
                                                </td>
                                                <td className="px-4 py-3.5 text-right whitespace-nowrap">
                                                    <RowActionsMenu
                                                        actions={[
                                                            {
                                                                label: 'Edit Supplier Details',
                                                                icon: <Edit className="h-3.5 w-3.5" />,
                                                                variant: 'primary',
                                                                onClick: () => openEdit(s),
                                                            },
                                                            {
                                                                label: 'Delete Supplier (Soft Delete)',
                                                                icon: (
                                                                    <Trash2 className="h-3.5 w-3.5" />
                                                                ),
                                                                variant: 'danger',
                                                                onClick: () => handleDelete(s),
                                                            },
                                                        ]}
                                                    />
                                                </td>
                                            </tr>
                                        ))
                                    )
                                ) : (
                                    filteredTrashed.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-4 py-10 text-center text-xs text-slate-500">
                                                No soft-deleted suppliers in the database trash.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredTrashed.map((s) => (
                                            <tr
                                                key={s.id}
                                                className="bg-red-50/20 transition-colors hover:bg-amber-50/30"
                                            >
                                                <td className="px-4 py-3.5 font-bold text-slate-600 line-through">
                                                    {s.name}
                                                </td>
                                                <td className="px-4 py-3.5 font-medium text-slate-500">
                                                    {s.contact}
                                                </td>
                                                <td className="px-4 py-3.5 text-slate-500">
                                                    {s.email}
                                                </td>
                                                <td className="px-4 py-3.5 text-slate-500">
                                                    {s.phone}
                                                </td>
                                                <td className="px-4 py-3.5 font-mono text-slate-500">
                                                    {s.tin_number}
                                                </td>
                                                <td className="px-4 py-3.5 text-right whitespace-nowrap">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRestore(s)}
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

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-xs shadow-2xl dark:border-white/10 dark:bg-[#0c243d]">
                        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                            {editing ? 'Edit Supplier' : 'Add New Supplier'}
                        </h3>
                        <form onSubmit={handleSave} className="mt-4 space-y-3.5">
                            <div>
                                <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                                    Company Name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                                    Contact Person *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={contact}
                                    onChange={(e) => setContact(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                                        Phone *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                                        TIN Number *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={tinNumber}
                                        onChange={(e) => setTinNumber(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-white/10">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="rounded-xl bg-[#15803d] px-4 py-2 font-extrabold text-white hover:bg-[#16a34a]"
                                >
                                    Save Supplier
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
