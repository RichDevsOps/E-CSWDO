import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { KeyRound } from 'lucide-react';
import { confirmAction } from '@/components/action-feedback';

export default function ChangePassword() {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        confirmAction({
            title: 'Confirm Password Update',
            message:
                'Are you sure you want to update your account password?',
            confirmText: 'Yes, Update Password',
            variant: 'primary',
            successMessage: 'Account password updated successfully.',
            onConfirm: () => {
                router.post(
                    '/change-password',
                    {
                        current_password: currentPassword,
                        new_password: newPassword,
                        new_password_confirmation: confirmPassword,
                    },
                    {
                        onSuccess: () => {
                            setCurrentPassword('');
                            setNewPassword('');
                            setConfirmPassword('');
                        },
                    },
                );
            },
        });
    };

    return (
        <>
            <Head title="Change Password" />

            <div className="mx-auto max-w-lg space-y-5">
                {/* Clean Modern Header */}
                <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0c243d]">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0b2b4c] text-[#fde047] shadow-xs">
                        <KeyRound className="h-5 w-5" />
                    </div>
                    <div>
                        <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                            Change Account Password
                        </h1>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Update your security credentials for the LGU Procurement Portal.
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-xs shadow-xs dark:border-white/10 dark:bg-[#0c243d]"
                >
                    <div>
                        <label className="mb-1.5 block font-bold text-slate-700 dark:text-slate-300">
                            Current Password *
                        </label>
                        <input
                            type="password"
                            required
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block font-bold text-slate-700 dark:text-slate-300">
                            New Password *
                        </label>
                        <input
                            type="password"
                            required
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block font-bold text-slate-700 dark:text-slate-300">
                            Confirm New Password *
                        </label>
                        <input
                            type="password"
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus:border-[#1d70b8] focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1d70b8] py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-[#165a96]"
                        >
                            <KeyRound className="h-4 w-4 text-[#fde047]" />
                            Update Password
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}
