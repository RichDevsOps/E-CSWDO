import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { ChevronDown, UserPlus } from 'lucide-react';
import { confirmAction } from '@/components/action-feedback';
import { LGU_OFFICE_GROUPS } from '@/data/lgu-offices';

export default function AdminUserNew() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState('Staff');
    const [department, setDepartment] = useState("CITY MAYOR'S OFFICE");
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('password');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        confirmAction({
            title: 'Register New System User',
            message: `Are you sure you want to register "${name}" (${role} — ${department})?`,
            confirmText: 'Yes, Register User',
            variant: 'primary',
            successMessage: `Registered user "${name}".`,
            onConfirm: () => {
                router.post('/admin/users', {
                    name,
                    email,
                    role,
                    department,
                    phone,
                    password,
                });
            },
        });
    };

    return (
        <>
            <Head title="Register New User" />

            <div className="mx-auto max-w-2xl space-y-5">
                {/* Clean Modern Header */}
                <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0b2b4c] text-[#fde047] shadow-xs">
                        <UserPlus className="h-5 w-5" />
                    </div>
                    <div>
                        <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                            Register New LGU / System User
                        </h1>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Create a new account with role-based access permissions.
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-xs shadow-xs dark:border-white/10 dark:bg-[#0c243d]"
                >
                    <div>
                        <label className="mb-1.5 block font-bold text-slate-700 dark:text-slate-300">
                            Full Name *
                        </label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Engr. Juan Dela Cruz"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block font-bold text-slate-700 dark:text-slate-300">
                            Official Email Address *
                        </label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="user@egovdigos.com"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block font-bold text-slate-700 dark:text-slate-300">
                                System Role *
                            </label>
                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 font-semibold focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                            >
                                <option value="Super Admin">Super Admin</option>
                                <option value="Admin">Admin (BAC Secretariat)</option>
                                <option value="Bidder">Bidder (Supplier)</option>
                                <option value="Requester">Requester</option>
                                <option value="Department_head">Department_head</option>
                                <option value="Staff">Staff</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-1.5 block font-bold text-slate-700 dark:text-slate-300">
                                Department / Office *
                            </label>
                            <div className="relative">
                                <select
                                    required
                                    value={department}
                                    onChange={(e) => setDepartment(e.target.value)}
                                    className="w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 pr-10 font-semibold focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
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
                                <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block font-bold text-slate-700 dark:text-slate-300">
                                Contact Phone
                            </label>
                            <input
                                type="text"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="0917-XXX-XXXX"
                                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="mb-1.5 block font-bold text-slate-700 dark:text-slate-300">
                                Initial Password *
                            </label>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                            />
                        </div>
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1d70b8] py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-[#165a96]"
                        >
                            <UserPlus className="h-4 w-4 text-[#fde047]" />
                            Register User Account
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}
