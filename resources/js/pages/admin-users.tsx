import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ChevronDown,
    Edit,
    RotateCcw,
    Trash2,
    Upload,
    UserCheck,
    UserPlus,
    Users,
    UserX,
} from 'lucide-react';
import { confirmAction, showFeedback } from '@/components/action-feedback';
import { RowActionsMenu } from '@/components/row-actions-menu';
import { LGU_OFFICE_GROUPS } from '@/data/lgu-offices';

interface UserRecord {
    [key: string]: unknown;
    id: number;
    name: string;
    email: string;
    role: string;
    department: string;
    phone?: string;
    status: string;
    deleted_at?: string;
}

export default function AdminUsers({
    users = [],
    trashedUsers = [],
}: {
    users: UserRecord[];
    trashedUsers?: UserRecord[];
}) {
    const [activeTab, setActiveTab] = useState<'active' | 'trash'>('active');
    const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
    const [showImportModal, setShowImportModal] = useState(false);

    const handleDeleteUser = (u: UserRecord) => {
        confirmAction({
            title: 'Delete User Account (Soft Delete)',
            message: `Are you sure you want to delete user account "${u.name}" (${u.email})? This user will be soft-deleted in the database and can be retrieved back from Trash anytime.`,
            confirmText: 'Yes, Move to Trash',
            variant: 'danger',
            onConfirm: () => {
                router.delete(`/admin/users/${u.id}`, {
                    preserveScroll: true,
                    onSuccess: () => {
                        showFeedback(`User account "${u.name}" soft-deleted. You can retrieve it anytime.`, 'info');
                    },
                });
            },
        });
    };

    const handleRestoreUser = (u: UserRecord) => {
        confirmAction({
            title: 'Restore User Account',
            message: `Are you sure you want to restore user account "${u.name}" (${u.email}) back to active status?`,
            confirmText: 'Yes, Restore User',
            variant: 'primary',
            onConfirm: () => {
                router.post(`/admin/users/${u.id}/restore`, {}, {
                    preserveScroll: true,
                    onSuccess: () => {
                        showFeedback(`User account "${u.name}" retrieved and restored to database records.`, 'success');
                    },
                });
            },
        });
    };

    const handleToggleStatus = (u: UserRecord) => {
        const nextStatus = u.status === 'Active' ? 'Deactivated' : 'Active';
        router.put(
            `/admin/users/${u.id}`,
            {
                name: u.name,
                email: u.email,
                role: u.role,
                department: u.department,
                status: nextStatus,
            },
            { preserveScroll: true }
        );
    };

    const handleSaveEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingUser) return;
        confirmAction({
            title: 'Update User Account',
            message: `Are you sure you want to save changes to "${editingUser.name}" (${editingUser.role})?`,
            confirmText: 'Yes, Save Changes',
            variant: 'primary',
            successMessage: `Updated user account for "${editingUser.name}".`,
            onConfirm: () => {
                router.put(
                    `/admin/users/${editingUser.id}`,
                    {
                        name: editingUser.name,
                        email: editingUser.email,
                        role: editingUser.role,
                        department: editingUser.department,
                        status: editingUser.status,
                        phone: editingUser.phone || '',
                    },
                    {
                        onSuccess: () => setEditingUser(null),
                    },
                );
            },
        });
    };

    return (
        <>
            <Head title="User Management" />

            <div className="space-y-5">
                {/* Clean Modern Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="flex items-center gap-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0b2b4c] text-[#fde047] shadow-xs">
                            <Users className="h-5 w-5" />
                        </div>
                        <div>
                            <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                                User Management (RBAC)
                            </h1>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Manage Super Admin, Admin (BAC Secretariat), Bidder, Department_head, Requester, and Staff accounts.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <button
                            type="button"
                            onClick={() => setShowImportModal(true)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                        >
                            <Upload className="h-3.5 w-3.5 text-[#15803d] dark:text-emerald-400" />
                            Import CSV
                        </button>
                        <Link
                            href="/admin/user/new"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1d70b8] px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#165a96]"
                        >
                            <UserPlus className="h-4 w-4 text-[#fde047]" />
                            Register New User
                        </Link>
                    </div>
                </div>

                {/* Clean Table with Active vs Trash Tabs */}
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
                            <span>Active Users</span>
                            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10.5px] font-bold text-[#1d70b8] dark:bg-blue-900/40 dark:text-sky-300">
                                {users.length}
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
                            {trashedUsers.length > 0 && (
                                <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10.5px] font-bold text-red-700">
                                    {trashedUsers.length}
                                </span>
                            )}
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-slate-200 bg-[#0b2b4c] text-[11px] font-bold tracking-wider text-white uppercase dark:border-white/10">
                                <tr>
                                    <th className="px-4 py-3.5">Full Name</th>
                                    <th className="px-4 py-3.5">Official Email</th>
                                    <th className="px-4 py-3.5">System Role</th>
                                    <th className="px-4 py-3.5">Department / Office</th>
                                    <th className="px-4 py-3.5">Status</th>
                                    <th className="px-4 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {activeTab === 'active' ? (
                                    users.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-4 py-8 text-center text-xs text-slate-500">
                                                No active users found.
                                            </td>
                                        </tr>
                                    ) : (
                                        users.map((u) => (
                                            <tr
                                                key={u.id}
                                                className="transition-colors hover:bg-slate-50/90 dark:hover:bg-white/5"
                                            >
                                                <td className="px-4 py-3.5 font-extrabold text-slate-900 dark:text-white">
                                                    {u.name}
                                                </td>
                                                <td className="px-4 py-3.5 font-semibold text-[#1d70b8] dark:text-sky-400">
                                                    {u.email}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-[#1d70b8] dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300">
                                                        {u.role}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5 font-semibold text-slate-700 dark:text-slate-300">
                                                    {u.department}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <span
                                                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                                                            u.status === 'Active'
                                                                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                                                                : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300'
                                                        }`}
                                                    >
                                                        {u.status}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5 text-right whitespace-nowrap">
                                                    <RowActionsMenu
                                                        actions={[
                                                            {
                                                                label: 'Edit User Account',
                                                                icon: <Edit className="h-3.5 w-3.5" />,
                                                                variant: 'primary',
                                                                onClick: () => setEditingUser(u),
                                                            },
                                                            {
                                                                label:
                                                                    u.status === 'Active'
                                                                        ? 'Deactivate Account'
                                                                        : 'Activate Account',
                                                                icon:
                                                                    u.status === 'Active' ? (
                                                                        <UserX className="h-3.5 w-3.5" />
                                                                    ) : (
                                                                        <UserCheck className="h-3.5 w-3.5" />
                                                                    ),
                                                                variant:
                                                                    u.status === 'Active'
                                                                        ? 'danger'
                                                                        : 'success',
                                                                onClick: () => handleToggleStatus(u),
                                                            },
                                                            {
                                                                label: 'Delete User (Soft Delete)',
                                                                icon: <Trash2 className="h-3.5 w-3.5" />,
                                                                variant: 'danger',
                                                                onClick: () => handleDeleteUser(u),
                                                            },
                                                        ]}
                                                    />
                                                </td>
                                            </tr>
                                        ))
                                    )
                                ) : (
                                    trashedUsers.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-4 py-10 text-center text-xs text-slate-500">
                                                No soft-deleted users in the database trash.
                                            </td>
                                        </tr>
                                    ) : (
                                        trashedUsers.map((u) => (
                                            <tr
                                                key={u.id}
                                                className="bg-red-50/20 transition-colors hover:bg-amber-50/30"
                                            >
                                                <td className="px-4 py-3.5 font-bold text-slate-600 line-through">
                                                    {u.name}
                                                </td>
                                                <td className="px-4 py-3.5 text-slate-500">
                                                    {u.email}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <span className="inline-flex items-center rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                                                        {u.role}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5 text-slate-500">
                                                    {u.department}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                                                        Soft-Deleted (In DB)
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5 text-right whitespace-nowrap">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRestoreUser(u)}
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

            {editingUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-xs shadow-2xl dark:border-white/10 dark:bg-[#0c243d]">
                        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                            Edit User Account
                        </h3>
                        <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5">
                            <div>
                                <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={editingUser.name}
                                    onChange={(e) =>
                                        setEditingUser({ ...editingUser, name: e.target.value })
                                    }
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={editingUser.email}
                                    onChange={(e) =>
                                        setEditingUser({ ...editingUser, email: e.target.value })
                                    }
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                                    Role
                                </label>
                                <select
                                    value={editingUser.role}
                                    onChange={(e) =>
                                        setEditingUser({ ...editingUser, role: e.target.value })
                                    }
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                                >
                                    <option value="Super Admin">Super Admin</option>
                                    <option value="Admin">Admin</option>
                                    <option value="Bidder">Bidder</option>
                                    <option value="Requester">Requester</option>
                                    <option value="Department_head">Department_head</option>
                                    <option value="Staff">Staff</option>
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                                    Department / Office
                                </label>
                                <div className="relative">
                                    <select
                                        required
                                        value={editingUser.department}
                                        onChange={(e) =>
                                            setEditingUser({
                                                ...editingUser,
                                                department: e.target.value,
                                            })
                                        }
                                        className="w-full cursor-pointer appearance-none rounded-xl border border-slate-300 bg-white px-3 py-2 pr-9 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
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
                            </div>
                            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-white/10">
                                <button
                                    type="button"
                                    onClick={() => setEditingUser(null)}
                                    className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="rounded-xl bg-[#1d70b8] px-4 py-2 font-extrabold text-white hover:bg-[#165a96]"
                                >
                                    Save User
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showImportModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-xs shadow-2xl dark:border-white/10 dark:bg-[#0c243d]">
                        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                            Bulk Import LGU Users (CSV)
                        </h3>
                        <p className="mt-1 text-slate-500 dark:text-slate-400">
                            Upload a CSV file with columns: Name, Email, Role, Department.
                        </p>
                        <input
                            type="file"
                            accept=".csv"
                            className="mt-4 w-full rounded-xl border border-slate-300 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                        />
                        <div className="mt-5 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setShowImportModal(false)}
                                className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowImportModal(false)}
                                className="rounded-xl bg-[#15803d] px-4 py-2 font-extrabold text-white hover:bg-[#16a34a]"
                            >
                                Upload &amp; Import
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
