import React from 'react';
import { DIGOS_SEAL_DATA_URI } from '@/lib/digos-seal-data';

export default function AppLogoIcon({
    className = 'h-8 w-8',
}: {
    className?: string;
}) {
    return (
        <img
            src={DIGOS_SEAL_DATA_URI}
            alt="Lungsod ng Digos Official Seal"
            className={`rounded-full object-contain ${className}`}
        />
    );
}
