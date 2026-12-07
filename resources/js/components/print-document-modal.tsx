import React from 'react';
import { Printer, X } from 'lucide-react';
import { DIGOS_SEAL_DATA_URI } from '@/lib/digos-seal-data';

export interface PrintableDocProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    subtitle?: string;
    referenceNo?: string;
    department?: string;
    date?: string;
    children: React.ReactNode;
    signatories?: Array<{ name: string; position: string; label?: string }>;
}

export function PrintDocumentModal({
    isOpen,
    onClose,
    title,
    subtitle,
    referenceNo,
    department,
    date,
    children,
    signatories,
}: PrintableDocProps) {
    if (!isOpen) return null;

    const defaultSignatories = signatories ?? [
        { label: 'Requested / Prepared By:', name: 'HOWARD TRESPLACIOS', position: "City Mayor's Office / Authorized Official" },
        { label: 'Certified Correct (BAC):', name: 'ATTY. GREGORIO R. ESTRADA, CPA', position: 'BAC Chairperson' },
        { label: 'Approved By (HOPE):', name: 'HON. JOSEF F. CAGAS', position: 'City Mayor - Head of Procuring Entity' },
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
            <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-md bg-white shadow-2xl">
                {/* Modal Top Control Bar */}
                <div className="flex items-center justify-between border-b bg-[#181a1f] px-5 py-3 text-white print:hidden">
                    <div className="flex items-center gap-2.5">
                        <img
                            src={DIGOS_SEAL_DATA_URI}
                            alt="Digos Seal"
                            className="h-7 w-7 rounded-full bg-white p-0.5 object-contain"
                        />
                        <span className="text-sm font-semibold tracking-wide">
                            Official Document Preview — {title}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-1.5 rounded bg-[#0d6efd] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                            <Printer className="h-3.5 w-3.5" />
                            Print / Save PDF
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded p-1 text-gray-300 hover:bg-white/10 hover:text-white"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                {/* Printable Document Body */}
                <div className="overflow-y-auto p-8 text-gray-900">
                    <div className="mx-auto max-w-3xl border border-gray-300 bg-white p-8 shadow-xs">
                        {/* Official LGU Header */}
                        <div className="flex items-center justify-center gap-5 border-b-2 border-gray-800 pb-4 text-center">
                            <img
                                src={DIGOS_SEAL_DATA_URI}
                                alt="Lungsod ng Digos Official Seal"
                                className="h-20 w-20 rounded-full bg-white p-0.5 object-contain"
                            />
                            <div>
                                <p className="text-xs font-semibold tracking-widest text-gray-600 uppercase">
                                    Republic of the Philippines
                                </p>
                                <p className="text-xs font-medium text-gray-600 uppercase">
                                    Province of Davao del Sur
                                </p>
                                <h2 className="text-lg font-extrabold tracking-wide text-gray-900 uppercase">
                                    City Government of Digos
                                </h2>
                                <p className="text-xs font-semibold text-blue-800 uppercase">
                                    Bids and Awards Committee (BAC) — LGU Procurement System
                                </p>
                            </div>
                        </div>

                        {/* Document Title & Metadata */}
                        <div className="my-5 text-center">
                            <h1 className="text-xl font-bold tracking-wide text-gray-900 uppercase">
                                {title}
                            </h1>
                            {subtitle && (
                                <p className="mt-1 text-xs font-medium text-gray-600">
                                    {subtitle}
                                </p>
                            )}
                        </div>

                        {(referenceNo || department || date) && (
                            <div className="mb-5 grid grid-cols-3 gap-4 rounded bg-gray-50 p-3 text-xs border border-gray-200">
                                {referenceNo && (
                                    <div>
                                        <span className="font-semibold text-gray-500 uppercase block">Reference No.:</span>
                                        <span className="font-bold text-gray-900 text-sm">{referenceNo}</span>
                                    </div>
                                )}
                                {department && (
                                    <div>
                                        <span className="font-semibold text-gray-500 uppercase block">Department / Office:</span>
                                        <span className="font-bold text-gray-900">{department}</span>
                                    </div>
                                )}
                                {date && (
                                    <div>
                                        <span className="font-semibold text-gray-500 uppercase block">Date:</span>
                                        <span className="font-bold text-gray-900">{date}</span>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Custom Content */}
                        <div className="text-sm leading-relaxed">{children}</div>

                        {/* Official Signatories */}
                        <div className="mt-10 grid grid-cols-3 gap-6 border-t border-gray-300 pt-6 text-xs">
                            {defaultSignatories.map((sig, idx) => (
                                <div key={idx} className="text-center">
                                    <p className="mb-6 text-left text-[11px] text-gray-500">
                                        {sig.label || 'Signed By:'}
                                    </p>
                                    <p className="border-b border-gray-800 pb-1 font-bold text-gray-900 uppercase">
                                        {sig.name}
                                    </p>
                                    <p className="mt-1 text-[11px] text-gray-600">{sig.position}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

