import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import {
    Edit,
    Package,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';
import { confirmAction } from '@/components/action-feedback';
import { RowActionsMenu } from '@/components/row-actions-menu';

interface CommonItemRow {
    id: number;
    description: string;
    unit: string;
    price: number;
    category: string;
}

export default function CommonItems({
    items = [],
    totalCatalogCount = 1506,
    categories = [
        'Construction Supply',
        'Drugs and Medicine',
        'Electrical Supply',
        'Food Supply',
        'Forms',
    ],
}: {
    items: CommonItemRow[];
    totalCatalogCount: number;
    categories: string[];
}) {
    const [selectedCategory, setSelectedCategory] = useState('All Categories');
    const [searchText, setSearchText] = useState('');
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState<CommonItemRow | null>(null);

    const [formDesc, setFormDesc] = useState('');
    const [formUnit, setFormUnit] = useState('pc');
    const [formPrice, setFormPrice] = useState('0.00');
    const [formCat, setFormCat] = useState(categories[0]);

    const filteredItems = items.filter((item) => {
        const matchCat =
            selectedCategory === 'All Categories' || item.category === selectedCategory;
        const matchSearch =
            !searchText ||
            item.description.toLowerCase().includes(searchText.toLowerCase());
        return matchCat && matchSearch;
    });

    const toggleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedIds(filteredItems.map((i) => i.id));
        } else {
            setSelectedIds([]);
        }
    };

    const toggleSelectOne = (id: number) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const openAddModal = () => {
        setEditingItem(null);
        setFormDesc('');
        setFormUnit('pc');
        setFormPrice('100.00');
        setFormCat(categories[0]);
        setShowModal(true);
    };

    const openEditModal = (item: CommonItemRow) => {
        setEditingItem(item);
        setFormDesc(item.description);
        setFormUnit(item.unit);
        setFormPrice(String(item.price));
        setFormCat(item.category);
        setShowModal(true);
    };

    const handleSaveItem = (e: React.FormEvent) => {
        e.preventDefault();
        confirmAction({
            title: editingItem ? 'Update Catalog Item' : 'Add Catalog Item',
            message: `Are you sure you want to ${editingItem ? 'save changes to' : 'add'} "${formDesc}" (${formCat})?`,
            confirmText: editingItem ? 'Yes, Save Changes' : 'Yes, Add Item',
            variant: 'primary',
            successMessage: editingItem
                ? `Updated "${formDesc}".`
                : `Added "${formDesc}" to catalog.`,
            onConfirm: () => {
                if (editingItem) {
                    router.put(
                        `/pr/common-items/${editingItem.id}`,
                        {
                            description: formDesc,
                            unit: formUnit,
                            price: parseFloat(formPrice || '0'),
                            category: formCat,
                        },
                        { onSuccess: () => setShowModal(false) },
                    );
                } else {
                    router.post(
                        '/pr/common-items',
                        {
                            description: formDesc,
                            unit: formUnit,
                            price: parseFloat(formPrice || '0'),
                            category: formCat,
                        },
                        { onSuccess: () => setShowModal(false) },
                    );
                }
            },
        });
    };

    const handleDeleteIds = (ids: number[]) => {
        if (ids.length === 0) return;
        confirmAction({
            title: 'Confirm Delete Items (Soft Delete)',
            message: `Are you sure you want to delete ${ids.length} selected catalog item(s)? These items will be soft-deleted in the database and can be retrieved back anytime.`,
            confirmText: `Yes, Soft Delete (${ids.length})`,
            variant: 'danger',
            successMessage: `Moved ${ids.length} catalog item(s) to Trash (Soft Deleted).`,
            onConfirm: () => {
                router.post(
                    '/pr/common-items/bulk-delete',
                    { ids },
                    {
                        onSuccess: () => setSelectedIds([]),
                    },
                );
            },
        });
    };

    return (
        <>
            <Head title="Manage Common Use Items" />

            <div className="space-y-5">
                {/* Clean Modern Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="flex items-center gap-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0b2b4c] text-[#fde047] shadow-xs">
                            <Package className="h-5 w-5" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2.5">
                                <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                                    Common Use Items Catalog
                                </h1>
                                <span className="rounded-full bg-[#1d70b8]/10 px-2.5 py-0.5 text-[11px] font-extrabold text-[#1d70b8] dark:bg-sky-500/20 dark:text-sky-300">
                                    {totalCatalogCount} Items
                                </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Standardized LGU procurement item prices and categories for Purchase Requests.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                        {selectedIds.length > 0 && (
                            <button
                                type="button"
                                onClick={() => handleDeleteIds(selectedIds)}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-rose-700"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete Selected ({selectedIds.length})
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={openAddModal}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1d70b8] px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#165a96]"
                        >
                            <Plus className="h-4 w-4 text-[#fde047]" />
                            Add Common Item
                        </button>
                    </div>
                </div>

                {/* Filter Bar */}
                <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="relative min-w-[240px] flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            placeholder="Search item description (e.g. #1 1/2 CW NAILS, ACETYLCYSTEINE)..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3.5 pl-10 text-xs text-slate-900 transition focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800/80 dark:text-white"
                        />
                    </div>

                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs font-semibold text-slate-700 focus:border-[#1d70b8] focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                        <option value="All Categories">All Categories</option>
                        {categories.map((cat) => (
                            <option key={cat} value={cat}>
                                {cat}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Clean Table with 3-Dots Action Menu */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-slate-200 bg-[#0b2b4c] text-[11px] font-bold tracking-wider text-white uppercase dark:border-white/10">
                                <tr>
                                    <th className="w-10 px-4 py-3.5">
                                        <input
                                            type="checkbox"
                                            checked={
                                                filteredItems.length > 0 &&
                                                selectedIds.length === filteredItems.length
                                            }
                                            onChange={(e) => toggleSelectAll(e.target.checked)}
                                            className="rounded border-slate-300"
                                        />
                                    </th>
                                    <th className="w-14 px-4 py-3.5">#</th>
                                    <th className="px-4 py-3.5">Description</th>
                                    <th className="px-4 py-3.5">Category</th>
                                    <th className="px-4 py-3.5">Unit</th>
                                    <th className="px-4 py-3.5 text-right">Unit Price</th>
                                    <th className="px-4 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {filteredItems.map((item, idx) => (
                                    <tr
                                        key={item.id}
                                        className="transition-colors hover:bg-slate-50/90 dark:hover:bg-white/5"
                                    >
                                        <td className="px-4 py-3.5">
                                            <input
                                                type="checkbox"
                                                checked={selectedIds.includes(item.id)}
                                                onChange={() => toggleSelectOne(item.id)}
                                                className="rounded border-slate-300"
                                            />
                                        </td>
                                        <td className="px-4 py-3.5 font-mono text-slate-400">
                                            {idx + 1}
                                        </td>
                                        <td className="px-4 py-3.5 font-bold text-slate-900 dark:text-white">
                                            {item.description}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-[#1d70b8] dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300">
                                                {item.category}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3.5 font-semibold text-slate-600 dark:text-slate-300">
                                            {item.unit}
                                        </td>
                                        <td className="px-4 py-3.5 text-right font-extrabold text-slate-900 dark:text-white">
                                            ₱{Number(item.price).toFixed(2)}
                                        </td>
                                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                                            <RowActionsMenu
                                                actions={[
                                                    {
                                                        label: 'Edit Common Item',
                                                        icon: <Edit className="h-3.5 w-3.5" />,
                                                        variant: 'primary',
                                                        onClick: () => openEditModal(item),
                                                    },
                                                    {
                                                        label: 'Delete Item',
                                                        icon: (
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        ),
                                                        variant: 'danger',
                                                        skipConfirm: true,
                                                        onClick: () =>
                                                            handleDeleteIds([item.id]),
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

            {/* Add / Edit Item Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-xs shadow-2xl dark:border-white/10 dark:bg-[#0c243d]">
                        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                            {editingItem ? 'Edit Common Use Item' : 'Add Common Use Item'}
                        </h3>
                        <form onSubmit={handleSaveItem} className="mt-4 space-y-3.5">
                            <div>
                                <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                                    Item Description *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formDesc}
                                    onChange={(e) => setFormDesc(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                                        Unit *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formUnit}
                                        onChange={(e) => setFormUnit(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                                        Unit Price (₱) *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        value={formPrice}
                                        onChange={(e) => setFormPrice(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                                    Category *
                                </label>
                                <select
                                    value={formCat}
                                    onChange={(e) => setFormCat(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                                >
                                    {categories.map((c) => (
                                        <option key={c} value={c}>
                                            {c}
                                        </option>
                                    ))}
                                </select>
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
                                    className="rounded-xl bg-[#1d70b8] px-4 py-2 font-extrabold text-white hover:bg-[#165a96]"
                                >
                                    Save Item
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
