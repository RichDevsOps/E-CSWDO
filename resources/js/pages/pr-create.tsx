import { Head, router, usePage } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { confirmAction, showFeedback } from '@/components/action-feedback';
import {
    ALL_LGU_DEPARTMENTS,
    LGU_DEPARTMENT_SECTIONS,
    LGU_OFFICE_GROUPS,
} from '@/data/lgu-offices';

interface CommonItemRecord {
    id: number;
    description: string;
    unit: string;
    price: number;
    category: string;
}

interface PrRowItem {
    category: string;
    item_description: string;
    qty: string;
    unit: string;
    unit_cost: string;
}

export default function PrCreate({
    commonItems = [],
    categories = [
        'Construction Supply',
        'Drugs and Medicine',
        'Electrical Supply',
        'Food Supply',
        'Forms',
    ],
}: {
    commonItems: CommonItemRecord[];
    categories: string[];
}) {
    const { auth } = usePage<{
        auth?: { user?: { name: string; department?: string } };
    }>().props;

    const [department, setDepartment] = useState(
        auth?.user?.department || "City Mayor's Office (CMO)",
    );
    const handleDepartmentChange = (val: string) => {
        setDepartment(val);
        const availableSections = LGU_DEPARTMENT_SECTIONS[val] || [];
        if (availableSections.length > 0) {
            setSection(availableSections[0]);
        } else {
            setSection('');
        }
    };

    const suggestedSections = LGU_DEPARTMENT_SECTIONS[department] || [];
    const [section, setSection] = useState(
        suggestedSections[0] || 'BAC (Bids and Awards Committee / Secretariat)',
    );
    const [controlNo, setControlNo] = useState('');
    const [dated, setDated] = useState('2026-10-10');
    const [description, setDescription] = useState('');
    const [purpose, setPurpose] = useState('');

    // Category Combobox state (matching the dark dropdown in the screenshot)
    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const [categoryQuery, setCategoryQuery] = useState<string>('');
    const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
    const categoryRef = useRef<HTMLDivElement>(null);

    const [rows, setRows] = useState<PrRowItem[]>([
        {
            category: '',
            item_description: '',
            qty: '',
            unit: '',
            unit_cost: '',
        },
    ]);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (
                categoryRef.current &&
                !categoryRef.current.contains(e.target as Node)
            ) {
                setCategoryDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () =>
            document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const filteredCategories = categories.filter(
        (cat) =>
            !categoryQuery ||
            cat.toLowerCase().includes(categoryQuery.toLowerCase()),
    );

    const filteredCatalog = commonItems.filter((item) => {
        return !selectedCategory || item.category === selectedCategory;
    });

    const addRow = () => {
        setRows((prev) => [
            ...prev,
            {
                category: selectedCategory || '',
                item_description: '',
                qty: '',
                unit: '',
                unit_cost: '',
            },
        ]);
        showFeedback('New item row added to the Purchase Request.', 'info');
    };

    const removeRow = (idx: number) => {
        const rowDesc = rows[idx]?.item_description || `Row #${idx + 1}`;
        confirmAction({
            title: 'Remove Item Row',
            message: `Are you sure you want to remove "${rowDesc}" from the Item List?`,
            confirmText: 'Yes, Remove Item',
            variant: 'danger',
            successMessage: `Removed "${rowDesc}" from Item List.`,
            onConfirm: () => {
                if (rows.length <= 1) {
                    setRows([
                        {
                            category: selectedCategory || '',
                            item_description: '',
                            qty: '',
                            unit: '',
                            unit_cost: '',
                        },
                    ]);
                    return;
                }
                setRows((prev) => prev.filter((_, i) => i !== idx));
            },
        });
    };

    const handleSelectCommonItem = (idx: number, desc: string) => {
        const found = commonItems.find((c) => c.description === desc);
        setRows((prev) =>
            prev.map((r, i) => {
                if (i !== idx) return r;
                if (found) {
                    return {
                        ...r,
                        category: found.category,
                        item_description: found.description,
                        qty: r.qty || '1',
                        unit: found.unit,
                        unit_cost: String(found.price),
                    };
                }
                return { ...r, item_description: desc };
            }),
        );
    };

    const totalAmount = rows.reduce(
        (acc, r) => acc + Number(r.qty || 0) * Number(r.unit_cost || 0),
        0,
    );

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        confirmAction({
            title: 'Submit Purchase Request',
            message: `Are you sure you want to submit this Purchase Request for ${department} (Total: ₱ ${totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})?`,
            confirmText: 'Yes, Submit PR',
            variant: 'primary',
            onConfirm: () => {
                const formattedDated = dated.includes('-')
                    ? (() => {
                          const [y, m, d] = dated.split('-');
                          return `${m}/${d}/${y}`;
                      })()
                    : dated;

                const preparedRows = rows.map((r) => ({
                    category:
                        r.category || selectedCategory || 'Construction Supply',
                    item_description:
                        r.item_description || 'Common Use Office Supply',
                    qty: Math.max(1, Number(r.qty || 1)),
                    unit: r.unit || 'pc',
                    unit_cost: Number(r.unit_cost || 0),
                }));

                router.post('/pr/store', {
                    department,
                    section: section || 'ADMINISTRATIVE SECTION',
                    control_no: controlNo || 'CMO-2026-119',
                    dated: formattedDated,
                    description:
                        description ||
                        `Procurement of ${preparedRows[0]?.item_description || 'Common Use Supplies'}`,
                    purpose:
                        purpose ||
                        description ||
                        'For official LGU operations.',
                    items: preparedRows,
                });
            },
        });
    };

    const inputClass =
        'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 transition focus:border-[#1d70b8] focus:ring-2 focus:ring-[#1d70b8]/15 focus:outline-none';

    return (
        <>
            <Head title="Create Purchase Request" />

            <div className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-xs">
                <h1 className="mb-5 text-lg font-bold tracking-tight text-slate-900">
                    Create Purchase Request
                </h1>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Row 1: Department, Section, Office Control No. */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                                Department / Office
                            </label>
                            <div className="relative">
                                <select
                                    value={department}
                                    onChange={(e) => handleDepartmentChange(e.target.value)}
                                    className={`${inputClass} cursor-pointer appearance-none pr-9 font-medium text-slate-800`}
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
                                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
                            </div>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                                Section / Unit
                            </label>
                            <div className="relative">
                                <select
                                    value={section}
                                    onChange={(e) => setSection(e.target.value)}
                                    className={`${inputClass} cursor-pointer appearance-none pr-9 font-medium text-slate-800`}
                                >
                                    <option value="">-- Select Section / Unit --</option>
                                    {suggestedSections.length > 0 ? (
                                        suggestedSections.map((sec) => (
                                            <option key={sec} value={sec}>
                                                {sec}
                                            </option>
                                        ))
                                    ) : (
                                        <>
                                            <option value="ADMINISTRATIVE SECTION">ADMINISTRATIVE SECTION</option>
                                            <option value="GENERAL SERVICES UNIT">GENERAL SERVICES UNIT</option>
                                            <option value="RECORDS UNIT">RECORDS UNIT</option>
                                        </>
                                    )}
                                </select>
                                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
                            </div>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                                Office Control No.
                            </label>
                            <input
                                type="text"
                                value={controlNo}
                                onChange={(e) => setControlNo(e.target.value)}
                                placeholder="e.g. CMO-2026-119"
                                className={inputClass}
                            />
                        </div>
                    </div>

                    {/* Row 2: Dated & PR No. (2 columns out of 3) */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                                Dated
                            </label>
                            <input
                                type="date"
                                required
                                value={dated}
                                onChange={(e) => setDated(e.target.value)}
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                                PR No.
                            </label>
                            <input
                                type="text"
                                disabled
                                value="Auto-generated on submit"
                                className="w-full rounded-lg border border-slate-300 bg-slate-200/75 px-3 py-2 text-xs text-slate-600"
                            />
                        </div>
                    </div>

                    {/* Row 3: Description (Spans 2 columns out of 3) */}
                    <div className="grid grid-cols-1 gap-4 pt-1 md:grid-cols-3">
                        <div className="md:col-span-2">
                            <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                                Description
                            </label>
                            <input
                                type="text"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Enter brief description of the request"
                                className={inputClass}
                            />
                        </div>
                    </div>

                    {/* Row 4: Select Category with Choices Arrow Logo */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                                Select Category
                            </label>
                            <div className="relative">
                                <select
                                    value={selectedCategory}
                                    onChange={(e) => {
                                        setSelectedCategory(e.target.value);
                                        setCategoryQuery(e.target.value);
                                    }}
                                    className={`${inputClass} cursor-pointer appearance-none pr-9 font-medium text-slate-800`}
                                >
                                    <option value="">-- Type or Select Category --</option>
                                    {categories.map((cat) => (
                                        <option key={cat} value={cat}>
                                            {cat}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
                            </div>
                        </div>
                    </div>

                    {/* Row 5: Item List */}
                    <div className="pt-1">
                        <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                            Item List
                        </label>

                        <div className="space-y-2.5">
                            {rows.map((row, idx) => {
                                const hasValues =
                                    row.qty !== '' && row.unit_cost !== '';
                                const lineAmount = hasValues
                                    ? (
                                          Number(row.qty || 0) *
                                          Number(row.unit_cost || 0)
                                      ).toFixed(2)
                                    : '';

                                return (
                                    <div
                                        key={idx}
                                        className="flex flex-wrap items-center gap-2 sm:flex-nowrap"
                                    >
                                        {/* Qty */}
                                        <input
                                            type="number"
                                            min="1"
                                            placeholder="Qty"
                                            value={row.qty}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setRows((prev) =>
                                                    prev.map((r, i) =>
                                                        i === idx
                                                            ? { ...r, qty: val }
                                                            : r,
                                                    ),
                                                );
                                            }}
                                            className="w-24 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 transition focus:border-[#1d70b8] focus:ring-2 focus:ring-[#1d70b8]/15 focus:outline-none"
                                        />

                                        {/* Unit (Not editable — auto-filled from selected item) */}
                                        <input
                                            type="text"
                                            disabled
                                            placeholder="Unit"
                                            value={row.unit}
                                            className="w-28 rounded-lg border border-slate-300 bg-slate-200/75 px-3 py-2 text-xs text-slate-600 placeholder:text-slate-500"
                                        />

                                        {/* -- Search or Select Item -- */}
                                        <select
                                            value={row.item_description}
                                            onChange={(e) =>
                                                handleSelectCommonItem(
                                                    idx,
                                                    e.target.value,
                                                )
                                            }
                                            className="min-w-[220px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 transition focus:border-[#1d70b8] focus:ring-2 focus:ring-[#1d70b8]/15 focus:outline-none"
                                        >
                                            <option value="">
                                                -- Search or Select Item --
                                            </option>
                                            {filteredCatalog.map((ci) => (
                                                <option
                                                    key={ci.id}
                                                    value={ci.description}
                                                >
                                                    {ci.description}
                                                </option>
                                            ))}
                                        </select>

                                        {/* Unit Cost (Not editable — auto-filled from selected item) */}
                                        <input
                                            type="text"
                                            disabled
                                            placeholder="Unit Cost"
                                            value={row.unit_cost}
                                            className="w-36 rounded-lg border border-slate-300 bg-slate-200/75 px-3 py-2 text-xs text-slate-600 placeholder:text-slate-500"
                                        />

                                        {/* Amount (Not editable — auto-calculated) */}
                                        <input
                                            type="text"
                                            disabled
                                            placeholder="Amount"
                                            value={lineAmount}
                                            className="w-36 rounded-lg border border-slate-300 bg-slate-200/75 px-3 py-2 text-xs text-slate-600 placeholder:text-slate-500"
                                        />

                                        {/* Red X Remove Button */}
                                        <button
                                            type="button"
                                            onClick={() => removeRow(idx)}
                                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#dc3545] text-[11px] font-bold text-white transition hover:bg-[#bb2d3b]"
                                            title="Remove item"
                                        >
                                            X
                                        </button>
                                    </div>
                                );
                            })}
                        </div>

                        {/* + Add Item & Total Row */}
                        <div className="mt-3 flex items-center justify-between">
                            <button
                                type="button"
                                onClick={addRow}
                                className="rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                            >
                                + Add Item
                            </button>

                            <div className="text-xs font-bold text-slate-900">
                                Total: ₱{' '}
                                {totalAmount.toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Row 6: Purpose */}
                    <div className="pt-1">
                        <label className="mb-1.5 block text-xs font-medium text-slate-700">
                            Purpose
                        </label>
                        <textarea
                            rows={3}
                            value={purpose}
                            onChange={(e) => setPurpose(e.target.value)}
                            className={inputClass}
                        />
                    </div>

                    {/* Submit PR Full-Width Blue Button */}
                    <div className="pt-1">
                        <button
                            type="submit"
                            className="w-full rounded-lg bg-[#0d6efd] py-2.5 text-center text-xs font-semibold text-white shadow-2xs transition hover:bg-[#0b5ed7]"
                        >
                            Submit PR
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}
