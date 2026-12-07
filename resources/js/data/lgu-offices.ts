export interface LguOffice {
    department: string;
    sections?: string[];
}

export interface LguOfficeGroup {
    group: string;
    offices: LguOffice[];
}

export const LGU_OFFICE_GROUPS: LguOfficeGroup[] = [
    {
        group: '1. Executive & Administrative Offices',
        offices: [
            {
                department: "City Mayor's Office (CMO)",
                sections: [
                    'BAC (Bids and Awards Committee / Secretariat)',
                    'ICT (Information and Communications Technology)',
                    'INTERNAL AUDIT SERVICES UNIT',
                    'CITY GREENING',
                    'LYDO (Local Youth Development Office)',
                    'CSPMO (City Special Projects Management Office)',
                    'CMO-TMC (Traffic Management Center)',
                    'CMO-Support to Liga ng mga Barangay',
                    'MRP',
                    'ADMINISTRATIVE SECTION',
                ],
            },
            { department: "City Administrator's Office" },
            { department: 'City Legal Office' },
            { department: 'City Human Resource Management Office (CHRMO)' },
            { department: 'City Information Office (CIO)' },
            { department: 'City General Services Office (CGSO / GSO)' },
        ],
    },
    {
        group: '2. Legislative Offices',
        offices: [
            {
                department: 'Office of the City Vice Mayor (OVM)',
                sections: ['Office of the Senior Citizens Affairs (OSP)', 'Administrative Division'],
            },
            {
                department: 'Office of the Sangguniang Panlungsod (SP)',
                sections: ['SP Secretariat', 'SP-Office of the Vice Mayor', 'SP Member (City Councilors)'],
            },
            { department: 'SP Secretariat' },
            { department: 'SP-Office of the Vice Mayor' },
            { department: "SP Member (City Councilors' Offices)" },
        ],
    },
    {
        group: '3. Finance, Revenue & Permitting Offices',
        offices: [
            { department: 'City Budget Office (CBO) / Office of the City Budget Officer' },
            { department: 'City Accounting Office / Office of the City Accountant' },
            { department: "City Treasurer's Office (CTO)" },
            { department: "City Assessor's Office (CAO)" },
            { department: 'Business Permit and Licensing Office (BPLO)' },
        ],
    },
    {
        group: '4. Planning, Engineering, Environment & Economic Development',
        offices: [
            { department: 'City Planning and Development Office (CPDO) / Office of the City Planning and Development Coordinator (OCPDC)' },
            {
                department: "City Engineer's Office (CEO)",
                sections: ['Maintenance Section', 'Construction Division', 'Motorpool Section'],
            },
            {
                department: 'City Environment and Natural Resources Office (CENRO)',
                sections: ['Environment and Natural Resources Services', 'Waste Management Section'],
            },
            {
                department: 'Office of the City Agriculturist (OCA / CAGRO)',
                sections: ['Support to Fishlanding Operation Program', 'Crops Division', 'Fisheries Section'],
            },
            { department: 'City Veterinary Office (CVO)' },
            { department: 'City Cooperative Office (CCO)' },
            { department: 'Local Economic Development and Investment Promotions Officer (LEDIPO)' },
            { department: 'Office of the City Economic Enterprise Manager (CEEDO / Economic Enterprise)' },
            { department: 'Office of the City Tourism Officer (City Tourism Office)' },
        ],
    },
    {
        group: '5. Social Services, Health, Housing & Disaster Management',
        offices: [
            {
                department: 'City Health Office (CHO)',
                sections: [
                    'Animal Bite Treatment Center',
                    'Safe Motherhood',
                    'AHDP (Adolescent Health & Development Program)',
                    'Sanitation Section',
                    'Pharmacy & Medical Supply',
                ],
            },
            {
                department: 'City Social Welfare and Development Office (CSWDO)',
                sections: ['CSWDO SFP / Supplementary Feeding Program', 'Child Development Section', 'Crisis Intervention Unit'],
            },
            { department: 'City Disaster Risk Reduction and Management Office (CDRRMO)' },
            { department: 'City Population and Development Office (CPOPD)' },
            { department: "City Civil Registrar's Office (LCRO)" },
            { department: 'City Housing Relocation Resettlement and Site Development Program' },
            { department: 'Public Employment Service Office (PESO)' },
        ],
    },
];

// Flat list of all department / office names for dropdowns, datalists, and filters
export const ALL_LGU_DEPARTMENTS: string[] = LGU_OFFICE_GROUPS.flatMap((group) =>
    group.offices.map((o) => o.department)
);

// Map of department to sections
export const LGU_DEPARTMENT_SECTIONS: Record<string, string[]> = LGU_OFFICE_GROUPS.reduce<
    Record<string, string[]>
>((acc, group) => {
    group.offices.forEach((o) => {
        if (o.sections && o.sections.length > 0) {
            acc[o.department] = o.sections;
        }
    });
    return acc;
}, {});

