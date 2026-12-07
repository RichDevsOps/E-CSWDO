import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    Archive,
    CheckCircle2,
    Download,
    Eye,
    FileCheck2,
    FileText,
    Plus,
    Printer,
    RotateCcw,
    Settings2,
    ShieldAlert,
    ShieldCheck,
    Sparkles,
    Trash2,
    UploadCloud,
    X,
    XCircle,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { confirmAction, showFeedback } from '@/components/action-feedback';
import { RowActionsMenu } from '@/components/row-actions-menu';
import type { Auth } from '@/types';

interface ClauseItem {
    id: string;
    section: string;
    title: string;
    snippet: string;
    detected: boolean;
    confidence: number;
}

interface ScreenedDoc {
    id: string;
    filename: string;
    fileSize: string;
    predictedClass: string;
    shortLabel: string;
    svcConfidence: number;
    validityDate: string;
    isExpired: boolean;
    status: 'VERIFIED' | 'DEFICIENT' | 'LOW_CONFIDENCE';
    clauses: ClauseItem[];
    extractedTextPreview: string;
    failureReason?: string;
}

interface SubmissionRecord {
    id: string;
    referenceNo: string;
    prNumber: string;
    prTitle: string;
    department: string;
    bidderName: string;
    tin: string;
    bidAmount: string;
    submittedAt: string;
    overallStatus: 'ELIGIBLE FOR BID OPENING (PASSED)' | 'DEFICIENT / FLAGGED BEFORE OPENING';
    overallScore: number;
    bacDecision?: 'APPROVED' | 'RETURNED';
    bacReviewedBy?: string;
    bacRemarks?: string;
    documents: ScreenedDoc[];
}

const INITIAL_SUBMISSIONS: SubmissionRecord[] = [
    {
        id: 'SUB-2026-003',
        referenceNo: 'BAC-2026-003',
        prNumber: 'PR #26-09-3529',
        prTitle: 'Supply and Delivery of Agricultural Seeds & Foliar Fertilizers',
        department: 'OFFICE OF THE CITY AGRICULTURIST',
        bidderName: 'Digos Prime Pharma & Medical Corp.',
        tin: '009-331-784-000',
        bidAmount: '₱179,000.00',
        submittedAt: 'Nov 10, 2026 • 01:45 PM',
        overallStatus: 'ELIGIBLE FOR BID OPENING (PASSED)',
        overallScore: 97.9,
        documents: [
            {
                id: 'DOC-301',
                filename: 'PhilGEPS_Platinum_DigosPrime.pdf',
                fileSize: '418 KB',
                shortLabel: '1. PhilGEPS Platinum Certificate',
                predictedClass: 'PhilGEPS Certificate of Registration (Platinum)',
                svcConfidence: 99.1,
                validityDate: 'Dec 18, 2026',
                isExpired: false,
                status: 'VERIFIED',
                extractedTextPreview:
                    'REPUBLIC OF THE PHILIPPINES • DEPARTMENT OF BUDGET AND MANAGEMENT • PROCUREMENT SERVICE • PHILGEPS CERTIFICATE OF PHILGEPS REGISTRATION (PLATINUM MEMBERSHIP) Pursuant to Section 8.5.2 of the 2016 Revised IRR of RA 9184, this Platinum Certificate of Registration is hereby issued to DIGOS PRIME PHARMA & MEDICAL CORP. Valid until December 18, 2026. Annex A: Eligibility Documents on File (Mayor Permit, Tax Clearance, Audited Financial Statement, PCAB/FDA License: Current and Valid).',
                clauses: [
                    {
                        id: 'C1',
                        section: 'RA 9184 Sec. 8.5.2',
                        title: 'Platinum Membership & Seal of Registration',
                        snippet: 'PHILGEPS CERTIFICATE OF REGISTRATION (PLATINUM MEMBERSHIP) Pursuant to Section 8.5.2 of the Revised IRR of RA 9184',
                        detected: true,
                        confidence: 99.4,
                    },
                    {
                        id: 'C2',
                        section: 'Annex A Verification',
                        title: 'Annex "A" List of Eligibility Documents Current & Valid',
                        snippet: 'Annex A: Eligibility Documents on File (Mayor Permit, Tax Clearance, Audited Financial Statement: Current and Valid)',
                        detected: true,
                        confidence: 98.7,
                    },
                    {
                        id: 'C3',
                        section: 'Validity Period',
                        title: 'Certificate Unexpired at Date of Bid Opening',
                        snippet: 'Valid until December 18, 2026',
                        detected: true,
                        confidence: 99.2,
                    },
                ],
            },
            {
                id: 'DOC-302',
                filename: 'Mayors_Business_Permit_2026_DigosPrime.pdf',
                fileSize: '510 KB',
                shortLabel: "2. Mayor's / Business Permit",
                predictedClass: "Mayor's / Business Permit (Current Year)",
                svcConfidence: 97.4,
                validityDate: 'Dec 31, 2026',
                isExpired: false,
                status: 'VERIFIED',
                extractedTextPreview:
                    'REPUBLIC OF THE PHILIPPINES • PROVINCE OF DAVAO DEL SUR • CITY OF DIGOS • OFFICE OF THE CITY MAYOR • BUSINESS PERMIT AND LICENSING OFFICE (BPLO) MAYOR PERMIT NO. BP-2026-08819. Pursuant to the Digos City Revenue Code, permission is hereby granted to DIGOS PRIME PHARMA & MEDICAL CORP. to operate Wholesale Medical, Agricultural & Laboratory Supplies. Valid until December 31, 2026.',
                clauses: [
                    {
                        id: 'C4',
                        section: 'RA 9184 Sec. 23.1(a)(ii)',
                        title: 'Issued by City/Municipality of Principal Place of Business',
                        snippet: 'CITY OF DIGOS • OFFICE OF THE CITY MAYOR • BUSINESS PERMIT AND LICENSING OFFICE (BPLO)',
                        detected: true,
                        confidence: 98.1,
                    },
                    {
                        id: 'C5',
                        section: 'Line of Business Match',
                        title: 'Registered Business Line Covers Procurement Scope',
                        snippet: 'permission is hereby granted to operate Wholesale Medical, Agricultural & Laboratory Supplies',
                        detected: true,
                        confidence: 96.5,
                    },
                    {
                        id: 'C6',
                        section: 'Current Year Validity',
                        title: 'Valid for Current Fiscal Year 2026',
                        snippet: 'Valid until December 31, 2026',
                        detected: true,
                        confidence: 98.9,
                    },
                ],
            },
            {
                id: 'DOC-303',
                filename: 'BIR_Tax_Clearance_2026_DigosPrime.pdf',
                fileSize: '335 KB',
                shortLabel: '3. BIR Tax Clearance Certificate',
                predictedClass: 'BIR Tax Clearance Certificate (EO 398)',
                svcConfidence: 98.2,
                validityDate: 'Nov 30, 2026',
                isExpired: false,
                status: 'VERIFIED',
                extractedTextPreview:
                    'REPUBLIC OF THE PHILIPPINES • DEPARTMENT OF FINANCE • BUREAU OF INTERNAL REVENUE • REVENUE REGION NO. 19 - DAVAO CITY • TAX CLEARANCE FOR BIDDING PURPOSES (Pursuant to Executive Order No. 398) TCC NO. RR19-2026-06-1192. This is to certify that DIGOS PRIME PHARMA & MEDICAL CORP. with TIN 009-331-784-000 has no delinquent tax liabilities and has satisfied all regular requirements for government procurement bidding.',
                clauses: [
                    {
                        id: 'C7',
                        section: 'EO 398 / RA 9184 Sec. 23.1',
                        title: 'Issued Specifically for Bidding Purposes (EO 398)',
                        snippet: 'TAX CLEARANCE FOR BIDDING PURPOSES (Pursuant to Executive Order No. 398)',
                        detected: true,
                        confidence: 99.0,
                    },
                    {
                        id: 'C8',
                        section: 'No Delinquent Liability',
                        title: 'Certification of No Delinquent Tax Liabilities',
                        snippet: 'has no delinquent tax liabilities and has satisfied all regular requirements for government procurement',
                        detected: true,
                        confidence: 97.6,
                    },
                    {
                        id: 'C9',
                        section: 'TIN Verification',
                        title: 'Taxpayer Identification Number (TIN) Verified',
                        snippet: 'TIN 009-331-784-000',
                        detected: true,
                        confidence: 98.4,
                    },
                ],
            },
            {
                id: 'DOC-304',
                filename: 'Omnibus_Sworn_Statement_DigosPrime.pdf',
                fileSize: '615 KB',
                shortLabel: '4. Omnibus Sworn Statement (OSS)',
                predictedClass: 'Omnibus Sworn Statement (GPPB Revised Form)',
                svcConfidence: 96.8,
                validityDate: 'Notarized Nov 2026',
                isExpired: false,
                status: 'VERIFIED',
                extractedTextPreview:
                    'REPUBLIC OF THE PHILIPPINES ) CITY OF DIGOS ) S.S. OMNIBUS SWORN STATEMENT (REVISED GPPB FORM). [1] Duly authorized representative. [2] Not blacklisted or barred from bidding by the GOP or any agency. [3] Each of the documents submitted in satisfaction of the bidding requirements is an authentic copy of the original. [4] Authorizing the HoPE or BAC to verify all documents. [5] Complying with disclosure of no relationship within the third civil degree. [6] Complying with existing labor laws and standards. [7] Aware of and responsibilities of a prospective bidder. [8] Did not give or pay directly or indirectly any commission, amount, fee, or any form of consideration (Anti-Graft RA 3019). SUBSCRIBED AND SWORN to before me this 8th day of November 2026 in Digos City. Doc. No. 214; Page No. 44; Book No. XI; Series of 2026.',
                clauses: [
                    {
                        id: 'OSS-1',
                        section: 'Sec. 25.3 (a) & (b)',
                        title: 'Signatory Authority & Non-Blacklisting Undertaking',
                        snippet: 'Duly authorized representative... Not blacklisted or barred from bidding by the GOP',
                        detected: true,
                        confidence: 97.5,
                    },
                    {
                        id: 'OSS-2',
                        section: 'Sec. 25.3 (c) & (d)',
                        title: 'Authenticity of Documents & Authority to Verify',
                        snippet: 'Each of the documents submitted is an authentic copy... Authorizing the HoPE or BAC to verify',
                        detected: true,
                        confidence: 98.1,
                    },
                    {
                        id: 'OSS-3',
                        section: 'Sec. 25.3 (e) / Sec. 47',
                        title: 'Affidavit of Disclosure of No Relationship (3rd Civil Degree)',
                        snippet: 'Complying with disclosure of no relationship within the third civil degree',
                        detected: true,
                        confidence: 96.2,
                    },
                    {
                        id: 'OSS-4',
                        section: 'Sec. 25.3 (f), (g) & (h)',
                        title: 'Labor Laws Compliance & Anti-Graft (RA 3019) Clause',
                        snippet: 'Complying with existing labor laws... Did not give or pay any commission or fee (RA 3019)',
                        detected: true,
                        confidence: 96.9,
                    },
                    {
                        id: 'OSS-5',
                        section: 'Notarial Act',
                        title: 'Valid Jurat & Notarial Register Details (Doc/Page/Book/Series)',
                        snippet: 'SUBSCRIBED AND SWORN to before me... Doc. No. 214; Page No. 44; Book No. XI; Series of 2026',
                        detected: true,
                        confidence: 95.8,
                    },
                ],
            },
        ],
    },
    {
        id: 'SUB-2026-002',
        referenceNo: 'BAC-2026-002',
        prNumber: 'PR #26-08-3379',
        prTitle: 'Procurement of IT Equipment, Rack Servers & Network Switches',
        department: 'CITY MAYOR OFFICE - IT DIVISION',
        bidderName: 'Mt. Apo Builders & General Merchandise',
        tin: '004-892-110-000',
        bidAmount: '₱139,800.00',
        submittedAt: 'Nov 10, 2026 • 10:15 AM',
        overallStatus: 'DEFICIENT / FLAGGED BEFORE OPENING',
        overallScore: 95.8,
        documents: [
            {
                id: 'DOC-201',
                filename: 'PhilGEPS_Platinum_MtApo.pdf',
                fileSize: '390 KB',
                shortLabel: '1. PhilGEPS Platinum Certificate',
                predictedClass: 'PhilGEPS Certificate of Registration (Platinum)',
                svcConfidence: 98.6,
                validityDate: 'Aug 19, 2026',
                isExpired: false,
                status: 'VERIFIED',
                extractedTextPreview:
                    'PHILGEPS CERTIFICATE OF PHILGEPS REGISTRATION (PLATINUM MEMBERSHIP) Issued to MT. APO BUILDERS & GENERAL MERCHANDISE pursuant to Section 8.5.2 of the Revised IRR of RA 9184. Annex A: All mandatory legal and financial eligibility documents current.',
                clauses: [
                    {
                        id: 'C201-1',
                        section: 'RA 9184 Sec. 8.5.2',
                        title: 'Platinum Membership & Seal of Registration',
                        snippet: 'PHILGEPS CERTIFICATE OF PHILGEPS REGISTRATION (PLATINUM MEMBERSHIP)',
                        detected: true,
                        confidence: 99.1,
                    },
                    {
                        id: 'C201-2',
                        section: 'Annex A Verification',
                        title: 'Annex "A" List of Eligibility Documents Current & Valid',
                        snippet: 'Annex A: All mandatory legal and financial eligibility documents current',
                        detected: true,
                        confidence: 98.0,
                    },
                ],
            },
            {
                id: 'DOC-202',
                filename: 'Mayors_Permit_MtApo_2026.pdf',
                fileSize: '480 KB',
                shortLabel: "2. Mayor's / Business Permit",
                predictedClass: "Mayor's / Business Permit (Current Year)",
                svcConfidence: 96.4,
                validityDate: 'Dec 31, 2026',
                isExpired: false,
                status: 'VERIFIED',
                extractedTextPreview:
                    'CITY OF DIGOS • BUSINESS PERMIT AND LICENSING OFFICE • PERMIT NO. BP-2026-04112 granted to MT. APO BUILDERS & GENERAL MERCHANDISE for General Merchandise, Hardware & IT Equipment. Valid until December 31, 2026.',
                clauses: [
                    {
                        id: 'C202-1',
                        section: 'RA 9184 Sec. 23.1(a)(ii)',
                        title: 'Issued by City/Municipality of Principal Place of Business',
                        snippet: 'CITY OF DIGOS • BUSINESS PERMIT AND LICENSING OFFICE',
                        detected: true,
                        confidence: 97.2,
                    },
                    {
                        id: 'C202-2',
                        section: 'Current Year Validity',
                        title: 'Valid for Current Fiscal Year 2026',
                        snippet: 'Valid until December 31, 2026',
                        detected: true,
                        confidence: 98.4,
                    },
                ],
            },
            {
                id: 'DOC-203',
                filename: 'BIR_TCC_MtApo_2026.pdf',
                fileSize: '310 KB',
                shortLabel: '3. BIR Tax Clearance Certificate',
                predictedClass: 'BIR Tax Clearance Certificate (EO 398)',
                svcConfidence: 97.1,
                validityDate: 'Oct 15, 2026',
                isExpired: false,
                status: 'VERIFIED',
                extractedTextPreview:
                    'BUREAU OF INTERNAL REVENUE • TAX CLEARANCE FOR BIDDING PURPOSES (EO 398) issued to MT. APO BUILDERS & GENERAL MERCHANDISE with TIN 004-892-110-000. No delinquent tax liabilities.',
                clauses: [
                    {
                        id: 'C203-1',
                        section: 'EO 398 / RA 9184 Sec. 23.1',
                        title: 'Issued Specifically for Bidding Purposes (EO 398)',
                        snippet: 'TAX CLEARANCE FOR BIDDING PURPOSES (EO 398)',
                        detected: true,
                        confidence: 98.2,
                    },
                ],
            },
            {
                id: 'DOC-204',
                filename: 'Omnibus_Sworn_Statement_MtApo_INCOMPLETE.pdf',
                fileSize: '495 KB',
                shortLabel: '4. Omnibus Sworn Statement (OSS)',
                predictedClass: 'Omnibus Sworn Statement (GPPB Revised Form)',
                svcConfidence: 91.2,
                validityDate: 'Notarized Nov 2026',
                isExpired: false,
                status: 'DEFICIENT',
                failureReason: 'Missing Clause #2: Affidavit of Disclosure of No Relationship (Sec. 25.3(e) / Sec. 47)',
                extractedTextPreview:
                    'OMNIBUS SWORN STATEMENT • MT. APO BUILDERS & GENERAL MERCHANDISE. [1] Duly authorized representative and not blacklisted. [2] Authentic copy of original documents and authority to verify. [WARNING: MISSING CLAUSE ON AFFIDAVIT OF DISCLOSURE OF NO RELATIONSHIP UNDER SEC. 47 OF RA 9184]. [3] Complying with existing labor laws and anti-graft provisions (RA 3019). SUBSCRIBED AND SWORN in Digos City.',
                clauses: [
                    {
                        id: 'C204-1',
                        section: 'Sec. 25.3 (a)-(d)',
                        title: 'Signatory Authority, Non-Blacklisting & Document Authenticity',
                        snippet: 'Duly authorized representative and not blacklisted... Authentic copy of original documents',
                        detected: true,
                        confidence: 95.4,
                    },
                    {
                        id: 'C204-2',
                        section: 'Sec. 25.3 (e) / Sec. 47',
                        title: 'Affidavit of Disclosure of No Relationship (3rd Civil Degree)',
                        snippet: 'REQUIRED STATUTORY CLAUSE NOT FOUND IN UPLOADED PDF TEXT',
                        detected: false,
                        confidence: 12.4,
                    },
                    {
                        id: 'C204-3',
                        section: 'Sec. 25.3 (f)-(h)',
                        title: 'Labor Laws Compliance & Anti-Graft (RA 3019) Clause',
                        snippet: 'Complying with existing labor laws and anti-graft provisions (RA 3019)',
                        detected: true,
                        confidence: 94.1,
                    },
                ],
            },
        ],
    },
    {
        id: 'SUB-2026-001',
        referenceNo: 'BAC-2026-001',
        prNumber: 'PR #26-07-3161',
        prTitle: 'Supply and Delivery of Medical Oxygen & Hospital Consumables',
        department: 'CITY HEALTH OFFICE (CHO)',
        bidderName: 'Davao Del Sur Med & Const Supply Inc.',
        tin: '008-412-991-000',
        bidAmount: '₱144,800.00',
        submittedAt: 'Nov 09, 2026 • 04:12 PM',
        overallStatus: 'ELIGIBLE FOR BID OPENING (PASSED)',
        overallScore: 98.4,
        bacDecision: 'APPROVED',
        bacReviewedBy: 'Howard Tresplacios (BAC Secretariat)',
        bacRemarks: 'All 4 RA 9184 eligibility documents and statutory clauses verified.',
        documents: [
            {
                id: 'DOC-101',
                filename: 'PhilGEPS_Platinum_DavaoMed.pdf',
                fileSize: '402 KB',
                shortLabel: '1. PhilGEPS Platinum Certificate',
                predictedClass: 'PhilGEPS Certificate of Registration (Platinum)',
                svcConfidence: 99.3,
                validityDate: 'Nov 30, 2026',
                isExpired: false,
                status: 'VERIFIED',
                extractedTextPreview:
                    'PHILGEPS CERTIFICATE OF PHILGEPS REGISTRATION (PLATINUM MEMBERSHIP) Issued to DAVAO DEL SUR MED & CONST SUPPLY INC. Valid until November 30, 2026. Annex A: All eligibility documents valid and current.',
                clauses: [
                    {
                        id: 'C101-1',
                        section: 'RA 9184 Sec. 8.5.2',
                        title: 'Platinum Membership & Annex A Current',
                        snippet: 'PHILGEPS CERTIFICATE OF REGISTRATION (PLATINUM)... Annex A: All eligibility documents valid',
                        detected: true,
                        confidence: 99.3,
                    },
                ],
            },
            {
                id: 'DOC-102',
                filename: 'Mayors_Permit_DavaoMed_2026.pdf',
                fileSize: '465 KB',
                shortLabel: "2. Mayor's / Business Permit",
                predictedClass: "Mayor's / Business Permit (Current Year)",
                svcConfidence: 98.0,
                validityDate: 'Dec 31, 2026',
                isExpired: false,
                status: 'VERIFIED',
                extractedTextPreview:
                    'CITY OF DIGOS • OFFICE OF THE CITY MAYOR • BUSINESS PERMIT NO. BP-2026-01928 issued to DAVAO DEL SUR MED & CONST SUPPLY INC. Valid until December 31, 2026.',
                clauses: [
                    {
                        id: 'C102-1',
                        section: 'RA 9184 Sec. 23.1(a)(ii)',
                        title: 'Digos City BPLO Permit Valid for Current Year 2026',
                        snippet: 'CITY OF DIGOS • OFFICE OF THE CITY MAYOR • Valid until December 31, 2026',
                        detected: true,
                        confidence: 98.5,
                    },
                ],
            },
            {
                id: 'DOC-103',
                filename: 'BIR_Tax_Clearance_DavaoMed.pdf',
                fileSize: '340 KB',
                shortLabel: '3. BIR Tax Clearance Certificate',
                predictedClass: 'BIR Tax Clearance Certificate (EO 398)',
                svcConfidence: 98.7,
                validityDate: 'Dec 15, 2026',
                isExpired: false,
                status: 'VERIFIED',
                extractedTextPreview:
                    'BUREAU OF INTERNAL REVENUE • TAX CLEARANCE FOR BIDDING PURPOSES (EO 398) issued to DAVAO DEL SUR MED & CONST SUPPLY INC. with TIN 008-412-991-000.',
                clauses: [
                    {
                        id: 'C103-1',
                        section: 'EO 398',
                        title: 'Valid BIR Tax Clearance for Bidding Purposes',
                        snippet: 'TAX CLEARANCE FOR BIDDING PURPOSES (EO 398)',
                        detected: true,
                        confidence: 98.7,
                    },
                ],
            },
            {
                id: 'DOC-104',
                filename: 'Omnibus_Sworn_Statement_DavaoMed.pdf',
                fileSize: '588 KB',
                shortLabel: '4. Omnibus Sworn Statement (OSS)',
                predictedClass: 'Omnibus Sworn Statement (GPPB Revised Form)',
                svcConfidence: 97.6,
                validityDate: 'Notarized Nov 2026',
                isExpired: false,
                status: 'VERIFIED',
                extractedTextPreview:
                    'OMNIBUS SWORN STATEMENT (REVISED GPPB FORM) • DAVAO DEL SUR MED & CONST SUPPLY INC. All 8 mandatory undertakings under Sec. 25.3 of the 2016 Revised IRR of RA 9184 and Notarial Jurat verified.',
                clauses: [
                    {
                        id: 'C104-1',
                        section: 'RA 9184 Sec. 25.3 (a)-(h)',
                        title: 'All 8 Mandatory Statutory Undertakings & Notarial Jurat Verified',
                        snippet: 'All 8 mandatory undertakings under Sec. 25.3 of the 2016 Revised IRR of RA 9184 verified',
                        detected: true,
                        confidence: 97.9,
                    },
                ],
            },
        ],
    },
];

const ACTIVE_RFQS = [
    {
        prNumber: 'PR #26-05-2388',
        department: 'CITY SOCIAL WELFARE AND DEVELOPMENT OFFICE',
        abc: '₱198,000',
        title: 'Supply and Delivery of Assistive Devices & Relief Packs',
    },
    {
        prNumber: 'PR #26-09-3529',
        department: 'OFFICE OF THE CITY AGRICULTURIST',
        abc: '₱185,000',
        title: 'Supply and Delivery of Agricultural Seeds & Foliar Fertilizers',
    },
    {
        prNumber: 'PR #26-08-3379',
        department: 'CITY MAYOR OFFICE - IT DIVISION',
        abc: '₱150,000',
        title: 'Procurement of IT Equipment, Rack Servers & Network Switches',
    },
    {
        prNumber: 'PR #26-07-3161',
        department: 'CITY HEALTH OFFICE (CHO)',
        abc: '₱160,000',
        title: 'Supply and Delivery of Medical Oxygen & Hospital Consumables',
    },
];

const SAMPLE_PDF_ASSETS = [
    { label: '1. PhilGEPS_Platinum.pdf', url: '/samples/ra9184/1_PhilGEPS_Platinum_Certificate.pdf' },
    { label: '2. Mayors_Permit.pdf', url: '/samples/ra9184/2_Mayors_Business_Permit_2026.pdf' },
    { label: '3. BIR_Tax_Clearance.pdf', url: '/samples/ra9184/3_BIR_Tax_Clearance_Certificate.pdf' },
    { label: '4. OSS_Compliant.pdf', url: '/samples/ra9184/4_Omnibus_Sworn_Statement_Compliant.pdf' },
    { label: '5. OSS_Deficient.pdf', url: '/samples/ra9184/5_Omnibus_Sworn_Statement_Deficient.pdf' },
];

export default function BacPreScreener() {
    const { auth } = usePage<{ auth?: Auth & { user?: { role?: string; company_name?: string; tin_number?: string; name?: string } } }>().props;
    const userRole = ((auth?.user?.role as string) || 'Super Admin').toLowerCase();
    const isSuperAdmin = userRole.includes('super');
    const isBidderUser = userRole.includes('bidder');
    const bidderCompanyName = auth?.user?.company_name || auth?.user?.name || 'Davao Del Sur Med & Const Supply Inc.';
    const bidderTin = auth?.user?.tin_number || '008-412-991-000';

    const [activeView, setActiveView] = useState<'review' | 'upload'>('review');
    const [submissions, setSubmissions] = useState<SubmissionRecord[]>(INITIAL_SUBMISSIONS);
    const [selectedSubId, setSelectedSubId] = useState<string>(INITIAL_SUBMISSIONS[0].id);
    const [inspectDoc, setInspectDoc] = useState<ScreenedDoc | null>(null);

    // Threshold Modal State
    const [showThresholdModal, setShowThresholdModal] = useState(false);
    const [svcThreshold, setSvcThreshold] = useState<number>(85);
    const [strictNotaryCheck, setStrictNotaryCheck] = useState<boolean>(true);
    const [strictExpiryCheck, setStrictExpiryCheck] = useState<boolean>(true);

    // Upload Form State
    const [selectedPr, setSelectedPr] = useState(ACTIVE_RFQS[0].prNumber);
    const [bidderName, setBidderName] = useState(isBidderUser ? bidderCompanyName : 'Davao Del Sur Med & Const Supply Inc.');
    const [tinNumber, setTinNumber] = useState(isBidderUser ? bidderTin : '008-412-991-000');
    const [bidAmount, setBidAmount] = useState('144800.00');
    const [uploadedFiles, setUploadedFiles] = useState<
        Array<{ name: string; size: string; presetMode: 'compliant' | 'deficient' }>
    >([
        { name: 'PhilGEPS_Platinum_Certificate_2026.pdf', size: '412 KB', presetMode: 'compliant' },
        { name: 'Mayors_Business_Permit_Digos_2026.pdf', size: '518 KB', presetMode: 'compliant' },
        { name: 'BIR_Tax_Clearance_EO398_2026.pdf', size: '329 KB', presetMode: 'compliant' },
        { name: 'Omnibus_Sworn_Statement_Notarized.pdf', size: '604 KB', presetMode: 'compliant' },
    ]);
    const [isScanning, setIsScanning] = useState(false);
    const [bacRemarksInput, setBacRemarksInput] = useState('');
    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const selectedSubmission = submissions.find((s) => s.id === selectedSubId) || submissions[0];

    const triggerToast = (
        msg: string,
        variant: 'success' | 'danger' | 'warning' | 'info' = 'success',
    ) => {
        setToastMessage(msg);
        showFeedback(msg, variant);
        setTimeout(() => setToastMessage(null), 4000);
    };

    const handleLoadPreset = (mode: 'compliant' | 'deficient') => {
        if (mode === 'compliant') {
            setBidderName('Southern Mindanao Medical & General Supply');
            setTinNumber('007-552-819-000');
            setBidAmount('189500.00');
            setUploadedFiles([
                { name: 'PhilGEPS_Platinum_SouthernMindanao.pdf', size: '420 KB', presetMode: 'compliant' },
                { name: 'Mayors_Permit_2026_SouthernMindanao.pdf', size: '490 KB', presetMode: 'compliant' },
                { name: 'BIR_Tax_Clearance_2026_SouthernMindanao.pdf', size: '340 KB', presetMode: 'compliant' },
                { name: 'Omnibus_Sworn_Statement_Complete.pdf', size: '610 KB', presetMode: 'compliant' },
            ]);
            triggerToast('Loaded Compliant Bidder Example (All 4 documents complete).');
        } else {
            setBidderName('Kapatagan Hardware & Construction Supply');
            setTinNumber('005-119-402-000');
            setBidAmount('192000.00');
            setUploadedFiles([
                { name: 'PhilGEPS_Platinum_Kapatagan.pdf', size: '395 KB', presetMode: 'compliant' },
                { name: 'Mayors_Permit_2026_Kapatagan.pdf', size: '475 KB', presetMode: 'compliant' },
                { name: 'BIR_Tax_Clearance_2026_Kapatagan.pdf', size: '315 KB', presetMode: 'compliant' },
                { name: 'Omnibus_Sworn_Statement_MISSING_CLAUSE_5.pdf', size: '480 KB', presetMode: 'deficient' },
            ]);
            triggerToast('Loaded Deficient Bidder Example (Missing Clause #2 in Omnibus Sworn Statement).');
        }
    };

    const handleFileDropOrSelect = (files: FileList | null) => {
        if (!files || files.length === 0) return;
        const added: Array<{
            name: string;
            size: string;
            presetMode: 'compliant' | 'deficient';
        }> = [];

        Array.from(files).forEach((file) => {
            const lowerName = file.name.toLowerCase();
            const isZip =
                lowerName.endsWith('.zip') || file.type.includes('zip');
            if (isZip) {
                // Expanded archive: simulate unpacking the 4 mandatory bid eligibility PDFs
                added.push(
                    {
                        name: `${file.name.replace(/\.zip$/i, '')}_PhilGEPS_Platinum.pdf`,
                        size: '428 KB',
                        presetMode: 'compliant',
                    },
                    {
                        name: `${file.name.replace(/\.zip$/i, '')}_Mayors_Permit_2026.pdf`,
                        size: '512 KB',
                        presetMode: 'compliant',
                    },
                    {
                        name: `${file.name.replace(/\.zip$/i, '')}_BIR_Tax_Clearance.pdf`,
                        size: '335 KB',
                        presetMode: 'compliant',
                    },
                    {
                        name: `${file.name.replace(/\.zip$/i, '')}_Omnibus_Sworn_Statement.pdf`,
                        size: '610 KB',
                        presetMode: 'compliant',
                    },
                );
            } else {
                const isDeficientFile =
                    lowerName.includes('deficient') ||
                    lowerName.includes('incomplete') ||
                    lowerName.includes('missing');
                added.push({
                    name: file.name,
                    size: `${Math.max(120, Math.round(file.size / 1024))} KB`,
                    presetMode: isDeficientFile ? 'deficient' : 'compliant',
                });
            }
        });

        setUploadedFiles((prev) => [...prev, ...added]);
        triggerToast(
            `Extracted & attached ${added.length} PDF eligibility document(s).`,
            'info',
        );
    };

    const handleRunPreScreener = (e: React.FormEvent) => {
        e.preventDefault();
        if (uploadedFiles.length === 0) {
            triggerToast(
                'Please upload at least 1 PDF document before checking eligibility.',
                'warning',
            );
            return;
        }

        confirmAction({
            title: 'Confirm Eligibility Pre-Screening',
            message: `Are you sure you want to run the RA 9184 Eligibility Check for "${bidderName}" (${uploadedFiles.length} PDF document(s))?`,
            confirmText: 'Yes, Check Eligibility',
            variant: 'primary',
            onConfirm: () => {
                setIsScanning(true);
                setTimeout(() => {
                    const hasDeficient = uploadedFiles.some(
                        (f) =>
                            f.presetMode === 'deficient' ||
                            f.name.toLowerCase().includes('deficient') ||
                            f.name.toLowerCase().includes('missing'),
                    );
                    const prObj =
                        ACTIVE_RFQS.find((r) => r.prNumber === selectedPr) ||
                        ACTIVE_RFQS[0];
                    const templateDocs = hasDeficient
                        ? INITIAL_SUBMISSIONS[1].documents
                        : INITIAL_SUBMISSIONS[0].documents;
                    const clonedDocs: ScreenedDoc[] = templateDocs.map(
                        (doc, idx) => ({
                            ...doc,
                            id: `DOC-NEW-${Date.now()}-${idx}`,
                            filename: uploadedFiles[idx]?.name || doc.filename,
                            fileSize: uploadedFiles[idx]?.size || doc.fileSize,
                        }),
                    );

                    const newSub: SubmissionRecord = {
                        id: `SUB-${Date.now()}`,
                        referenceNo: `BAC-2026-00${submissions.length + 1}`,
                        prNumber: prObj.prNumber,
                        prTitle: prObj.title,
                        department: prObj.department,
                        bidderName: bidderName || 'Unnamed LGU Bidder',
                        tin: tinNumber || '000-000-000-000',
                        bidAmount: `₱${Number(bidAmount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
                        submittedAt: 'Just now • Live Check',
                        overallStatus: hasDeficient
                            ? 'DEFICIENT / FLAGGED BEFORE OPENING'
                            : 'ELIGIBLE FOR BID OPENING (PASSED)',
                        overallScore: hasDeficient ? 94.6 : 98.2,
                        documents: clonedDocs,
                    };

                    setSubmissions((prev) => [newSub, ...prev]);
                    setSelectedSubId(newSub.id);
                    setIsScanning(false);
                    setActiveView('review');
                    triggerToast(
                        `Eligibility check complete for ${newSub.bidderName}: ${
                            hasDeficient
                                ? 'FAILED (Missing Clause Flagged)'
                                : 'PASSED (All 4 Documents Verified)'
                        }`,
                        hasDeficient ? 'warning' : 'success',
                    );
                }, 500);
            },
        });
    };

    const handleBacDecision = (decision: 'APPROVED' | 'RETURNED') => {
        confirmAction({
            title:
                decision === 'APPROVED'
                    ? 'Approve Bidder for Bid Opening'
                    : 'Flag / Disqualify Bidder',
            message:
                decision === 'APPROVED'
                    ? `Are you sure you want to approve "${selectedSubmission.bidderName}" as Eligible for Bid Opening (${selectedSubmission.prNumber})?`
                    : `Are you sure you want to flag/disqualify "${selectedSubmission.bidderName}" for ${selectedSubmission.prNumber} due to deficient eligibility documents?`,
            confirmText:
                decision === 'APPROVED'
                    ? 'Yes, Approve Bidder'
                    : 'Yes, Flag / Disqualify',
            variant: decision === 'APPROVED' ? 'success' : 'danger',
            onConfirm: () => {
                const reviewerName =
                    (auth?.user?.name as string) || 'Howard Tresplacios';
                setSubmissions((prev) =>
                    prev.map((sub) =>
                        sub.id === selectedSubmission.id
                            ? {
                                  ...sub,
                                  bacDecision: decision,
                                  bacReviewedBy: `${reviewerName} (BAC Secretariat)`,
                                  bacRemarks:
                                      bacRemarksInput.trim() ||
                                      (decision === 'APPROVED'
                                          ? 'Confirmed eligible for bid opening and Abstract of Quotation.'
                                          : 'Disqualified / Flagged due to missing statutory requirement.'),
                              }
                            : sub,
                    ),
                );
                setBacRemarksInput('');
                triggerToast(
                    decision === 'APPROVED'
                        ? `Approved ${selectedSubmission.bidderName} for Bid Opening.`
                        : `Flagged ${selectedSubmission.bidderName} as Deficient.`,
                    decision === 'APPROVED' ? 'success' : 'danger',
                );
            },
        });
    };

    const handleToggleDocStatus = (doc: ScreenedDoc) => {
        const nextStatus = doc.status === 'VERIFIED' ? 'DEFICIENT' : 'VERIFIED';
        setSubmissions((prev) =>
            prev.map((sub) => {
                if (sub.id !== selectedSubmission.id) return sub;
                const updatedDocs = sub.documents.map((d) =>
                    d.id === doc.id
                        ? {
                              ...d,
                              status: nextStatus as 'VERIFIED' | 'DEFICIENT',
                              clauses: d.clauses.map((c) => ({
                                  ...c,
                                  detected: nextStatus === 'VERIFIED',
                              })),
                          }
                        : d,
                );
                const allPassed = updatedDocs.every(
                    (d) => d.status === 'VERIFIED',
                );
                return {
                    ...sub,
                    documents: updatedDocs,
                    overallStatus: allPassed
                        ? 'ELIGIBLE FOR BID OPENING (PASSED)'
                        : 'DEFICIENT / FLAGGED BEFORE OPENING',
                };
            }),
        );
    };

    const handleDeleteDoc = (doc: ScreenedDoc) => {
        setSubmissions((prev) =>
            prev.map((sub) => {
                if (sub.id !== selectedSubmission.id) return sub;
                return {
                    ...sub,
                    documents: sub.documents.filter((d) => d.id !== doc.id),
                };
            }),
        );
    };

    const handleExportSummaryReport = () => {
        confirmAction({
            title: 'Generate Pre-Screening Summary Report',
            message: `Generate a consolidated pre-screening outcome and supplier compliance report for all ${submissions.length} digital bid envelope submissions?`,
            confirmText: 'Yes, Download Report',
            variant: 'primary',
            onConfirm: () => {
                const headers = [
                    'Reference No.',
                    'PR Number',
                    'Procurement Project',
                    'Department',
                    'Bidder / Supplier Name',
                    'TIN Number',
                    'Bid Amount',
                    'Submission Time',
                    'ML Confidence Score',
                    'Eligibility Status',
                    'BAC Decision',
                    'Reviewed By',
                    'Verified Documents Count',
                    'Deficient Documents',
                ];

                const csvRows = submissions.map((sub) => {
                    const verifiedCount = sub.documents.filter(
                        (d) => d.status === 'VERIFIED',
                    ).length;
                    const deficientNames = sub.documents
                        .filter((d) => d.status !== 'VERIFIED')
                        .map((d) => d.shortLabel)
                        .join('; ');
                    return [
                        `"${sub.referenceNo}"`,
                        `"${sub.prNumber}"`,
                        `"${sub.prTitle.replace(/"/g, '""')}"`,
                        `"${sub.department.replace(/"/g, '""')}"`,
                        `"${sub.bidderName.replace(/"/g, '""')}"`,
                        `"${sub.tin}"`,
                        `"${sub.bidAmount}"`,
                        `"${sub.submittedAt}"`,
                        `"${sub.overallScore}%"`,
                        `"${sub.overallStatus}"`,
                        `"${sub.bacDecision || 'PENDING'}"`,
                        `"${sub.bacReviewedBy || 'N/A'}"`,
                        `"${verifiedCount} of ${sub.documents.length}"`,
                        `"${deficientNames || 'None (All Compliant)'}"`,
                    ].join(',');
                });

                const csvContent = [headers.join(','), ...csvRows].join('\n');
                const blob = new Blob([csvContent], {
                    type: 'text/csv;charset=utf-8;',
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `BAC_PreScreening_Summary_Report_${new Date().toISOString().slice(0, 10)}.csv`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                triggerToast(
                    'Pre-screening compliance summary report generated successfully.',
                    'success',
                );
            },
        });
    };

    const handleDeleteSubmission = (sub: SubmissionRecord) => {
        if (submissions.length <= 1) {
            triggerToast(
                'Cannot delete the last remaining bid submission.',
                'warning',
            );
            return;
        }
        confirmAction({
            title: 'Delete Bid Submission (Soft Delete)',
            message: `Are you sure you want to delete the bid submission of "${sub.bidderName}" (${sub.referenceNo} • ${sub.prNumber})? This will soft-delete the record in the database so it can be retrieved back anytime.`,
            confirmText: 'Yes, Soft Delete Submission',
            variant: 'danger',
            onConfirm: () => {
                const numericId = parseInt(sub.id.replace(/\D/g, ''), 10);
                if (numericId) {
                    router.delete(`/bac-pre-screener/submissions/${numericId}`, {
                        preserveScroll: true,
                    });
                }
                const remaining = submissions.filter((s) => s.id !== sub.id);
                setSubmissions(remaining);
                setSelectedSubId(remaining[0].id);
                triggerToast(
                    `Bid submission for ${sub.bidderName} soft-deleted. Data can be retrieved back from the database.`,
                    'info',
                );
            },
        });
    };

    const isEligible = selectedSubmission.overallStatus.includes('PASSED');
    const deficientDocs = selectedSubmission.documents.filter((d) => d.status !== 'VERIFIED');

    return (
        <>
            <Head title="BAC Pre-Screener — Bid Eligibility Check" />

            <div className="mx-auto max-w-[1600px] space-y-4">
                {/* Toast Notification */}
                {toastMessage && (
                    <div className=" flex items-center justify-between rounded-lg border border-blue-200 bg-[#0b2b4c] px-4 py-3 text-xs font-semibold text-white shadow-sm">
                        <div className="flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-amber-400" />
                            <span>{toastMessage}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setToastMessage(null)}
                            className="text-slate-300 hover:text-white"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                )}

                {/* 1. SIMPLE, DIRECT HEADER BAR */}
                <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-xs sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-lg font-bold text-slate-900">
                                BAC Pre-Screener (Bid Eligibility Check)
                            </h1>
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                                RA 9184 Checklist
                            </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Verify the 4 required bidder documents (PhilGEPS, Mayor&apos;s Permit, BIR Tax Clearance, and Omnibus Sworn Statement) before bid opening.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1">
                            <button
                                type="button"
                                onClick={() => setActiveView('review')}
                                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                                    activeView === 'review'
                                        ? 'bg-[#0b2b4c] text-white shadow-xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                <FileCheck2 className="h-3.5 w-3.5" />
                                Submitted Bids ({submissions.length})
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveView('upload')}
                                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                                    activeView === 'upload'
                                        ? 'bg-[#1d70b8] text-white shadow-xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                <Plus className="h-3.5 w-3.5" />
                                Check New Bid
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={handleExportSummaryReport}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            title="Generate Summary Report (CSV)"
                        >
                            <Download className="h-3.5 w-3.5 text-[#15803d]" />
                            Report
                        </button>

                        {isSuperAdmin && (
                            <button
                                type="button"
                                onClick={() => setShowThresholdModal(true)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                title="Configure Verification Rules"
                            >
                                <Settings2 className="h-3.5 w-3.5 text-slate-500" />
                                Rules ({svcThreshold}%)
                            </button>
                        )}
                    </div>
                </div>

                {/* ===================================================================== */}
                {/* VIEW 1: SUBMITTED BIDS — DIRECT FULL-WIDTH CHECKLIST                  */}
                {/* ===================================================================== */}
                {activeView === 'review' && (
                    <div className="space-y-4">
                        {/* Bidder Selector Tabs (Full Width Row so nothing is squished) */}
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                            {submissions.map((sub) => {
                                const isSelected = sub.id === selectedSubmission.id;
                                const passed = sub.overallStatus.includes('PASSED');
                                return (
                                    <button
                                        key={sub.id}
                                        type="button"
                                        onClick={() => setSelectedSubId(sub.id)}
                                        className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors ${
                                            isSelected
                                                ? 'border-[#1d70b8] bg-[#f0f7ff] ring-2 ring-[#1d70b8]/20'
                                                : 'border-slate-200 bg-white hover:bg-slate-50'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-mono text-xs font-bold text-[#1d70b8]">
                                                {sub.referenceNo} • {sub.prNumber}
                                            </span>
                                            <span
                                                className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-bold ${
                                                    passed
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : 'bg-red-100 text-red-800'
                                                }`}
                                            >
                                                {passed ? (
                                                    <CheckCircle2 className="h-3 w-3" />
                                                ) : (
                                                    <AlertTriangle className="h-3 w-3" />
                                                )}
                                                {passed ? 'PASSED' : 'FAILED'}
                                            </span>
                                        </div>
                                        <p className="mt-1.5 truncate text-sm font-bold text-slate-900">
                                            {sub.bidderName}
                                        </p>
                                        <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                                            <span>Bid: <strong className="text-slate-700">{sub.bidAmount}</strong></span>
                                            <span>
                                                {sub.bacDecision
                                                    ? `BAC: ${sub.bacDecision}`
                                                    : 'Pending BAC Action'}
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Selected Bidder Full-Width Checklist Card */}
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
                            {/* Top Status & Bidder Info Bar (Solid Color, No Gradient) */}
                            <div
                                className={`flex flex-col justify-between gap-3 border-b px-5 py-4 lg:flex-row lg:items-center ${
                                    isEligible
                                        ? 'border-emerald-200 bg-emerald-50/70'
                                        : 'border-red-200 bg-red-50/70'
                                }`}
                            >
                                <div className="flex items-start gap-3">
                                    <div
                                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white ${
                                            isEligible ? 'bg-[#15803d]' : 'bg-[#dc2626]'
                                        }`}
                                    >
                                        {isEligible ? (
                                            <ShieldCheck className="h-5 w-5" />
                                        ) : (
                                            <ShieldAlert className="h-5 w-5" />
                                        )}
                                    </div>
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="text-base font-bold text-slate-900">
                                                {selectedSubmission.bidderName}
                                            </h2>
                                            <span
                                                className={`rounded px-2.5 py-0.5 text-xs font-bold text-white ${
                                                    isEligible ? 'bg-[#15803d]' : 'bg-[#dc2626]'
                                                }`}
                                            >
                                                {isEligible
                                                    ? 'ELIGIBLE FOR BID OPENING (4/4 PASSED)'
                                                    : 'FLAGGED — DEFICIENT DOCUMENT'}
                                            </span>
                                        </div>
                                        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                                            <span>
                                                TIN: <strong className="font-mono text-slate-800">{selectedSubmission.tin}</strong>
                                            </span>
                                            <span>•</span>
                                            <span>
                                                PR:{' '}
                                                <Link
                                                    href="/pr/list"
                                                    className="font-bold text-[#1d70b8] hover:underline"
                                                >
                                                    {selectedSubmission.prNumber}
                                                </Link>{' '}
                                                ({selectedSubmission.department})
                                            </span>
                                            <span>•</span>
                                            <span>
                                                Bid Amount: <strong className="text-slate-900">{selectedSubmission.bidAmount}</strong>
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => window.print()}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                    >
                                        <Printer className="h-3.5 w-3.5" />
                                        Print Checklist
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleDeleteSubmission(
                                                selectedSubmission,
                                            )
                                        }
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        Delete
                                    </button>
                                </div>
                            </div>

                            {/* Plain-English Reason Alert if Flagged */}
                            {deficientDocs.length > 0 && (
                                <div className="border-b border-red-200 bg-red-50 px-5 py-3 text-xs text-red-900">
                                    {deficientDocs.map((doc) => {
                                        const missingClauses = doc.clauses.filter((c) => !c.detected);
                                        return (
                                            <div key={doc.id} className="flex items-center gap-2 font-semibold">
                                                <XCircle className="h-4 w-4 shrink-0 text-red-600" />
                                                <span>
                                                    Why it failed: <strong>{doc.shortLabel}</strong> ({doc.filename}) is missing{' '}
                                                    <span className="underline">
                                                        {missingClauses.map((m) => `${m.title} (${m.section})`).join(', ')}
                                                    </span>
                                                    .
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Full-Width 4-Document Checklist Table */}
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr>
                                            <th className="px-5 py-3 text-xs font-bold uppercase">
                                                Required Document (RA 9184)
                                            </th>
                                            <th className="px-4 py-3 text-xs font-bold uppercase">
                                                Uploaded PDF File
                                            </th>
                                            <th className="px-4 py-3 text-xs font-bold uppercase">
                                                Validity / Expiry
                                            </th>
                                            <th className="px-4 py-3 text-xs font-bold uppercase">
                                                Legal Clause Check
                                            </th>
                                            <th className="px-4 py-3 text-center text-xs font-bold uppercase">
                                                Result
                                            </th>
                                            <th className="px-5 py-3 text-right text-xs font-bold uppercase">
                                                Action
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200">
                                        {selectedSubmission.documents.map((doc) => {
                                            const passedClauseCount = doc.clauses.filter((c) => c.detected).length;
                                            const totalClauseCount = doc.clauses.length;
                                            const missingClause = doc.clauses.find((c) => !c.detected);
                                            const isDocPassed = doc.status === 'VERIFIED';

                                            return (
                                                <tr
                                                    key={doc.id}
                                                    onClick={() => setInspectDoc(doc)}
                                                    className="cursor-pointer transition-colors hover:bg-slate-50"
                                                >
                                                    <td className="px-5 py-3.5 font-bold text-slate-900">
                                                        {doc.shortLabel}
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        <div className="flex items-center gap-2">
                                                            <FileText className="h-4 w-4 shrink-0 text-[#1d70b8]" />
                                                            <span className="font-medium text-slate-800">
                                                                {doc.filename}
                                                            </span>
                                                            <span className="text-xs text-slate-400">
                                                                ({doc.fileSize})
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-700">
                                                        {doc.validityDate}
                                                    </td>
                                                    <td className="px-4 py-3.5 text-xs">
                                                        {isDocPassed ? (
                                                            <span className="font-semibold text-emerald-700">
                                                                All {totalClauseCount}/{totalClauseCount} required clauses verified
                                                            </span>
                                                        ) : (
                                                            <span className="font-bold text-red-600">
                                                                {passedClauseCount}/{totalClauseCount} verified — Missing:{' '}
                                                                {missingClause?.title || 'Required Clause'}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3.5 text-center">
                                                        {isDocPassed ? (
                                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                                PASSED
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-800">
                                                                <XCircle className="h-3.5 w-3.5" />
                                                                FAILED
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td
                                                        className="px-5 py-3.5 text-right"
                                                        onClick={(e) => e.stopPropagation()}
                                                    >
                                                        <RowActionsMenu
                                                            actions={[
                                                                {
                                                                    label: 'View Clauses & Text',
                                                                    icon: <Eye className="h-3.5 w-3.5" />,
                                                                    onClick: () => setInspectDoc(doc),
                                                                    variant: 'primary',
                                                                },
                                                                {
                                                                    label: 'Print Document Check',
                                                                    icon: <Printer className="h-3.5 w-3.5" />,
                                                                    onClick: () => window.print(),
                                                                },
                                                                {
                                                                    label: isDocPassed
                                                                        ? 'Flag as Deficient'
                                                                        : 'Mark as Passed (Override)',
                                                                    icon: isDocPassed ? (
                                                                        <AlertTriangle className="h-3.5 w-3.5" />
                                                                    ) : (
                                                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                                                    ),
                                                                    variant: isDocPassed
                                                                        ? 'warning'
                                                                        : 'success',
                                                                    confirmTitle: isDocPassed
                                                                        ? 'Flag Document as Deficient'
                                                                        : 'Override Document to Passed',
                                                                    confirmMessage: `Are you sure you want to ${
                                                                        isDocPassed
                                                                            ? 'flag'
                                                                            : 'mark as PASSED'
                                                                    } "${doc.shortLabel}" (${doc.filename})?`,
                                                                    confirmText: isDocPassed
                                                                        ? 'Yes, Flag Document'
                                                                        : 'Yes, Mark Passed',
                                                                    successMessage: `Updated "${doc.shortLabel}" status.`,
                                                                    onClick: () => handleToggleDocStatus(doc),
                                                                },
                                                                {
                                                                    label: 'Delete Document',
                                                                    icon: <Trash2 className="h-3.5 w-3.5" />,
                                                                    variant: 'danger',
                                                                    confirmTitle: 'Delete Document from Checklist',
                                                                    confirmMessage: `Are you sure you want to delete "${doc.filename}" (${doc.shortLabel}) from ${selectedSubmission.bidderName}'s checklist? This action cannot be undone.`,
                                                                    confirmText: 'Yes, Delete Document',
                                                                    successMessage: `Deleted "${doc.filename}" from checklist.`,
                                                                    onClick: () => handleDeleteDoc(doc),
                                                                },
                                                            ]}
                                                        />
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {/* Simple 1-Line BAC Decision Footer */}
                            <div className="flex flex-col justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3.5 lg:flex-row lg:items-center">
                                <div className="flex items-center gap-2 text-xs text-slate-600">
                                    <span className="font-bold text-slate-800">BAC Action:</span>
                                    {selectedSubmission.bacDecision ? (
                                        <span
                                            className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-bold ${
                                                selectedSubmission.bacDecision === 'APPROVED'
                                                    ? 'bg-emerald-100 text-emerald-800'
                                                    : 'bg-red-100 text-red-800'
                                            }`}
                                        >
                                            {selectedSubmission.bacDecision} by {selectedSubmission.bacReviewedBy} — &ldquo;{selectedSubmission.bacRemarks}&rdquo;
                                        </span>
                                    ) : (
                                        <span>Review the 4 documents above and record the BAC decision.</span>
                                    )}
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <input
                                        type="text"
                                        value={bacRemarksInput}
                                        onChange={(e) => setBacRemarksInput(e.target.value)}
                                        placeholder="Optional BAC remarks..."
                                        className="w-60 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-[#1d70b8] focus:outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleBacDecision('APPROVED')}
                                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#15803d] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#116932]"
                                    >
                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                        Approve Bidder
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleBacDecision('RETURNED')}
                                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#dc2626] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#b91c1c]"
                                    >
                                        <XCircle className="h-3.5 w-3.5" />
                                        Flag / Disqualify
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* ===================================================================== */}
                {/* VIEW 2: CHECK NEW BID — SIMPLE, DIRECT FORM                           */}
                {/* ===================================================================== */}
                {activeView === 'upload' && (
                    <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
                        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Check New Bidder Eligibility Envelope
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Upload the bidder&apos;s PDF documents or load a test example below.
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => handleLoadPreset('compliant')}
                                    className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                                >
                                    Load Passed Example
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleLoadPreset('deficient')}
                                    className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100"
                                >
                                    Load Failed Example
                                </button>
                            </div>
                        </div>

                        <form onSubmit={handleRunPreScreener} className="mt-4 space-y-4">
                            <div>
                                <label className="mb-1 block text-xs font-bold text-slate-700">
                                    Purchase Request (PR)
                                </label>
                                <select
                                    value={selectedPr}
                                    onChange={(e) => setSelectedPr(e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-[#1d70b8] focus:outline-none"
                                >
                                    {ACTIVE_RFQS.map((rfq) => (
                                        <option key={rfq.prNumber} value={rfq.prNumber}>
                                            {rfq.prNumber} — {rfq.department} ({rfq.abc}) — {rfq.title}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-xs font-bold text-slate-700">
                                        Bidder / Company Name
                                    </label>
                                    <input
                                        type="text"
                                        value={bidderName}
                                        onChange={(e) => setBidderName(e.target.value)}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#1d70b8] focus:outline-none"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-bold text-slate-700">
                                        TIN Number
                                    </label>
                                    <input
                                        type="text"
                                        value={tinNumber}
                                        onChange={(e) => setTinNumber(e.target.value)}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-[#1d70b8] focus:outline-none"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-bold text-slate-700">
                                        Bid Amount (₱)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={bidAmount}
                                        onChange={(e) => setBidAmount(e.target.value)}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-900 focus:border-[#1d70b8] focus:outline-none"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Dropzone */}
                            <div
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    handleFileDropOrSelect(e.dataTransfer.files);
                                }}
                                onClick={() => fileInputRef.current?.click()}
                                className="cursor-pointer rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center transition-colors hover:border-[#1d70b8] hover:bg-blue-50/30"
                            >
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".pdf,.zip,application/pdf,application/zip"
                                    multiple
                                    className="hidden"
                                    onChange={(e) => handleFileDropOrSelect(e.target.files)}
                                />
                                <div className="flex items-center justify-center gap-2">
                                    <UploadCloud className="h-7 w-7 text-[#1d70b8]" />
                                    <Archive className="h-6 w-6 text-amber-500" />
                                </div>
                                <p className="mt-1.5 text-xs font-bold text-slate-800">
                                    Click or Drag &amp; Drop Zipped or PDF Bid Eligibility Files Here
                                </p>
                                <p className="mt-0.5 text-[11px] text-slate-500">
                                    Supports <strong>.ZIP</strong> bid envelopes or individual <strong>.PDF</strong> files (1. PhilGEPS Platinum • 2. Mayor&apos;s Permit • 3. BIR Tax Clearance • 4. Omnibus Sworn Statement)
                                </p>
                            </div>

                            {/* Sample PDFs */}
                            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                                <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-slate-600">
                                    <Download className="h-3.5 w-3.5 text-[#1d70b8]" />
                                    Sample Test PDFs (Download & Drag Above):
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {SAMPLE_PDF_ASSETS.map((sample) => (
                                        <a
                                            key={sample.label}
                                            href={sample.url}
                                            download
                                            className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-[#1d70b8] hover:bg-blue-50"
                                        >
                                            {sample.label}
                                        </a>
                                    ))}
                                </div>
                            </div>

                            {/* Attached Files List */}
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                                    <span>Attached PDFs ({uploadedFiles.length})</span>
                                    {uploadedFiles.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                confirmAction({
                                                    title: 'Clear All Attached PDFs',
                                                    message: `Are you sure you want to remove all ${uploadedFiles.length} attached PDF file(s)?`,
                                                    confirmText: 'Yes, Clear All',
                                                    variant: 'danger',
                                                    successMessage:
                                                        'Cleared all attached PDF files.',
                                                    onConfirm: () =>
                                                        setUploadedFiles([]),
                                                })
                                            }
                                            className="text-red-600 hover:underline"
                                        >
                                            Clear All
                                        </button>
                                    )}
                                </div>
                                {uploadedFiles.map((file, index) => (
                                    <div
                                        key={`${file.name}-${index}`}
                                        className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                                    >
                                        <div className="flex items-center gap-2 truncate">
                                            <FileText className="h-4 w-4 shrink-0 text-[#1d70b8]" />
                                            <span className="truncate font-semibold text-slate-800">
                                                {file.name}
                                            </span>
                                            <span className="text-slate-400">({file.size})</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                confirmAction({
                                                    title: 'Remove Attached PDF',
                                                    message: `Are you sure you want to remove "${file.name}" from the attached files?`,
                                                    confirmText: 'Yes, Remove File',
                                                    variant: 'danger',
                                                    successMessage: `Removed "${file.name}".`,
                                                    onConfirm: () =>
                                                        setUploadedFiles((prev) =>
                                                            prev.filter(
                                                                (_, idx) =>
                                                                    idx !== index,
                                                            ),
                                                        ),
                                                })
                                            }
                                            className="text-slate-400 hover:text-red-600"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setActiveView('review')}
                                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isScanning}
                                    className="inline-flex items-center gap-2 rounded-lg bg-[#1d70b8] px-5 py-2 text-xs font-bold text-white hover:bg-[#155a96] disabled:opacity-50"
                                >
                                    {isScanning ? (
                                        <>
                                            <RotateCcw className="h-4 w-4 animate-spin" />
                                            Checking Documents...
                                        </>
                                    ) : (
                                        <>
                                            <FileCheck2 className="h-4 w-4" />
                                            Check Eligibility Now
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>

            {/* ========================================================================= */}
            {/* MODAL 1: DOCUMENT CLAUSE & EXTRACTED TEXT VIEWER                          */}
            {/* ========================================================================= */}
            {inspectDoc && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
                    <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                        <div className="flex items-center justify-between border-b border-slate-200 bg-[#0b2b4c] px-5 py-3.5 text-white">
                            <div>
                                <h3 className="text-sm font-bold">{inspectDoc.shortLabel}</h3>
                                <p className="text-xs text-slate-300">
                                    {inspectDoc.filename} • Validity: {inspectDoc.validityDate}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setInspectDoc(null)}
                                className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="space-y-4 overflow-y-auto p-5">
                            <div>
                                <h4 className="mb-2 text-xs font-bold uppercase text-slate-500">
                                    Required Clauses Checklist
                                </h4>
                                <div className="space-y-2">
                                    {inspectDoc.clauses.map((clause) => (
                                        <div
                                            key={clause.id}
                                            className={`rounded-lg border p-3 ${
                                                clause.detected
                                                    ? 'border-emerald-200 bg-emerald-50/50'
                                                    : 'border-red-300 bg-red-50'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    {clause.detected ? (
                                                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                                                    ) : (
                                                        <XCircle className="h-4 w-4 shrink-0 text-red-600" />
                                                    )}
                                                    <span className="text-xs font-bold text-slate-900">
                                                        {clause.title}
                                                    </span>
                                                </div>
                                                <span className="rounded bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                                                    {clause.section}
                                                </span>
                                            </div>
                                            <p
                                                className={`mt-1.5 pl-6 font-mono text-[11px] ${
                                                    clause.detected ? 'text-slate-600' : 'font-bold text-red-700'
                                                }`}
                                            >
                                                &ldquo;{clause.snippet}&rdquo;
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <h4 className="mb-1.5 text-xs font-bold uppercase text-slate-500">
                                    Extracted PDF Text
                                </h4>
                                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-700">
                                    {inspectDoc.extractedTextPreview}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-end border-t border-slate-200 bg-slate-50 px-5 py-3">
                            <button
                                type="button"
                                onClick={() => setInspectDoc(null)}
                                className="rounded-lg bg-[#0b2b4c] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#153e6b]"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ========================================================================= */}
            {/* MODAL 2: SUPER ADMIN RULES SETTINGS                                       */}
            {/* ========================================================================= */}
            {showThresholdModal && isSuperAdmin && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
                    <div className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                        <div className="flex items-center justify-between bg-[#0b2b4c] px-5 py-3.5 text-white">
                            <h3 className="text-sm font-bold">Pre-Screener Verification Rules</h3>
                            <button
                                type="button"
                                onClick={() => setShowThresholdModal(false)}
                                className="text-slate-300 hover:text-white"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="space-y-4 p-5">
                            <div>
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-bold text-slate-700">
                                        Minimum Match Threshold
                                    </label>
                                    <span className="font-mono text-xs font-bold text-[#1d70b8]">
                                        {svcThreshold}%
                                    </span>
                                </div>
                                <input
                                    type="range"
                                    min={70}
                                    max={98}
                                    value={svcThreshold}
                                    onChange={(e) => setSvcThreshold(Number(e.target.value))}
                                    className="mt-2 w-full accent-[#1d70b8]"
                                />
                            </div>

                            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 p-3 text-xs">
                                <span className="font-semibold text-slate-800">
                                    Require Notarial Register Details (OSS)
                                </span>
                                <input
                                    type="checkbox"
                                    checked={strictNotaryCheck}
                                    onChange={(e) => setStrictNotaryCheck(e.target.checked)}
                                    className="h-4 w-4 accent-[#1d70b8]"
                                />
                            </label>

                            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 p-3 text-xs">
                                <span className="font-semibold text-slate-800">
                                    Auto-Flag Expired Permits & Clearances
                                </span>
                                <input
                                    type="checkbox"
                                    checked={strictExpiryCheck}
                                    onChange={(e) => setStrictExpiryCheck(e.target.checked)}
                                    className="h-4 w-4 accent-[#1d70b8]"
                                />
                            </label>
                        </div>

                        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowThresholdModal(false);
                                    triggerToast(`Saved verification rules (Threshold: ${svcThreshold}%).`);
                                }}
                                className="rounded-lg bg-[#1d70b8] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#155a96]"
                            >
                                Save Settings
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
