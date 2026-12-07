import React from 'react';
import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center overflow-hidden rounded-full border border-[#f59e0b] bg-white p-0.5">
                <AppLogoIcon className="size-full" />
            </div>
            <div className="ml-1.5 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-tight font-bold">
                    LGU Procurement
                </span>
            </div>
        </>
    );
}
