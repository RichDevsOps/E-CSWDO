<?php

namespace Database\Seeders;

use App\Models\BacMember;
use App\Models\BidDocument;
use App\Models\BidSubmission;
use App\Models\CommonItem;
use App\Models\MlSetting;
use App\Models\PurchaseRequest;
use App\Models\PurchaseRequestItem;
use App\Models\Supplier;
use App\Models\User;
use App\Services\BacPreScreenerMlService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Seed Users
        $superAdmin = User::updateOrCreate(
            ['email' => 'howard@egovdigos.com'],
            [
                'name' => 'Howard Tresplacios',
                'password' => Hash::make('password'),
                'role' => 'Super Admin',
                'department' => "CITY MAYOR'S OFFICE",
                'phone' => '0917-555-0101',
                'status' => 'Active',
                'email_verified_at' => now(),
            ]
        );

        $bacAdmin = User::updateOrCreate(
            ['email' => 'bac@egovdigos.com'],
            [
                'name' => 'Atty. Maria Clara Santos',
                'password' => Hash::make('password'),
                'role' => 'Admin',
                'department' => 'BAC SECRETARIAT OFFICE',
                'phone' => '0917-555-0102',
                'status' => 'Active',
                'email_verified_at' => now(),
            ]
        );

        $bidderUser = User::updateOrCreate(
            ['email' => 'bidder@supplier.com'],
            [
                'name' => 'Davao Del Sur Med & Const Supply Inc.',
                'password' => Hash::make('password'),
                'role' => 'Bidder',
                'department' => 'REGISTERED SUPPLIER / BIDDER',
                'company_name' => 'Davao Del Sur Med & Const Supply Inc.',
                'contact_person' => 'Engr. Ramon Magsaysay Jr.',
                'phone' => '0918-888-4512',
                'tin_number' => '008-412-991-000',
                'status' => 'Active',
                'email_verified_at' => now(),
            ]
        );

        User::updateOrCreate(
            ['email' => 'ceo@egovdigos.com'],
            [
                'name' => 'Engr. Roberto Villanueva',
                'password' => Hash::make('password'),
                'role' => 'Department_head',
                'department' => "CITY ENGINEER'S OFFICE",
                'phone' => '0919-222-3311',
                'status' => 'Active',
                'email_verified_at' => now(),
            ]
        );

        User::updateOrCreate(
            ['email' => 'enro@egovdigos.com'],
            [
                'name' => 'Juan Dela Cruz',
                'password' => Hash::make('password'),
                'role' => 'Requester',
                'department' => 'CITY ENVIRONMENT AND NATURAL RESOURCES OFFICE',
                'phone' => '0920-441-9981',
                'status' => 'Active',
                'email_verified_at' => now(),
            ]
        );

        User::updateOrCreate(
            ['email' => 'cho@egovdigos.com'],
            [
                'name' => 'Dr. Elena Morales',
                'password' => Hash::make('password'),
                'role' => 'Staff',
                'department' => 'CITY HEALTH OFFICE',
                'phone' => '0917-339-1120',
                'status' => 'Active',
                'email_verified_at' => now(),
            ]
        );

        // 2. Seed ML Settings
        $mlSettings = MlSetting::firstOrCreate([], [
            'confidence_threshold' => 85.00,
            'strict_clause_check' => true,
            'require_valid_dates' => true,
            'vectorizer_ngram_range' => '(1, 2) Unigram + Bigram TF-IDF',
            'classifier_c_param' => 'C=1.0 LinearSVC (Platt Calibrated)',
        ]);

        // 3. Seed Suppliers
        $suppliersData = [
            [
                'user_id' => $bidderUser->id,
                'name' => 'Davao Del Sur Med & Const Supply Inc.',
                'contact' => 'Engr. Ramon Magsaysay Jr.',
                'email' => 'bidder@supplier.com',
                'phone' => '0918-888-4512',
                'tin_number' => '008-412-991-000',
                'address' => 'Rizal Avenue, Zone 2, Digos City, Davao del Sur',
            ],
            [
                'user_id' => null,
                'name' => 'Mt. Apo Builders & General Merchandise',
                'contact' => 'Carlos Dominguez III',
                'email' => 'sales@mtapobuilders.ph',
                'phone' => '0917-712-9044',
                'tin_number' => '004-819-221-000',
                'address' => 'Quezon Ave., Brgy. Zone 1, Digos City',
            ],
            [
                'user_id' => null,
                'name' => 'Digos Prime Pharma & Medical Corp.',
                'contact' => 'Dra. Patricia Tan',
                'email' => 'bids@digosprimepharma.com',
                'phone' => '0922-891-3341',
                'tin_number' => '009-331-784-000',
                'address' => 'Estrada St., Brgy. San Jose, Digos City',
            ],
            [
                'user_id' => null,
                'name' => 'Mindanao Tech & ICT Solutions Enterprise',
                'contact' => 'Kevin Uy',
                'email' => 'info@mindanaotech.ph',
                'phone' => '0915-611-2090',
                'tin_number' => '007-552-118-000',
                'address' => 'Magsaysay St., Digos City, Davao del Sur',
            ],
            [
                'user_id' => null,
                'name' => 'Southern Agro-Fishery & Hardware Trading',
                'contact' => 'Hernando Bautista',
                'email' => 'southernagro@gmail.com',
                'phone' => '0919-400-8712',
                'tin_number' => '005-910-653-000',
                'address' => 'National Highway, Tres de Mayo, Digos City',
            ],
            [
                'user_id' => null,
                'name' => 'Davao Gulf Electrical & Industrial Supply',
                'contact' => 'Marissa Lim',
                'email' => 'davaogulfelectrical@yahoo.com',
                'phone' => '0917-842-6619',
                'tin_number' => '002-664-901-000',
                'address' => 'Lapu-Lapu Ext., Digos City',
            ],
        ];

        $suppliers = [];
        foreach ($suppliersData as $s) {
            $suppliers[] = Supplier::updateOrCreate(['tin_number' => $s['tin_number']], $s);
        }

        // 4. Seed Common Use Items
        $commonItemsData = [
            ['description' => '#1 1/2 CW NAILS', 'unit' => 'kg', 'price' => 85.00, 'category' => 'Construction Supply'],
            ['description' => '#2 CW NAILS COMMON WIRE', 'unit' => 'kg', 'price' => 85.00, 'category' => 'Construction Supply'],
            ['description' => '#3 CW NAILS COMMON WIRE', 'unit' => 'kg', 'price' => 82.00, 'category' => 'Construction Supply'],
            ['description' => '#4 CW NAILS COMMON WIRE', 'unit' => 'kg', 'price' => 82.00, 'category' => 'Construction Supply'],
            ['description' => 'PORTLAND CEMENT, 40KG PREMIUM', 'unit' => 'bag', 'price' => 265.00, 'category' => 'Construction Supply'],
            ['description' => 'DEFORMED REINFORCING STEEL BAR 10MM X 6M', 'unit' => 'length', 'price' => 195.00, 'category' => 'Construction Supply'],
            ['description' => 'DEFORMED REINFORCING STEEL BAR 12MM X 6M', 'unit' => 'length', 'price' => 278.00, 'category' => 'Construction Supply'],
            ['description' => 'MARINE PLYWOOD 1/4" X 4\' X 8\' STANDARD', 'unit' => 'sheet', 'price' => 540.00, 'category' => 'Construction Supply'],
            ['description' => 'ACETYLCYSTEINE, 200mg Granules for Solution', 'unit' => 'sachet', 'price' => 14.50, 'category' => 'Drugs and Medicine'],
            ['description' => 'AMLODIPINE, 10mg Tablet (Blister Pack x 100)', 'unit' => 'box', 'price' => 320.00, 'category' => 'Drugs and Medicine'],
            ['description' => 'AMOXICILLIN, 500mg Capsule (Box of 100)', 'unit' => 'box', 'price' => 450.00, 'category' => 'Drugs and Medicine'],
            ['description' => 'PARACETAMOL, 500mg Tablet (Box of 100)', 'unit' => 'box', 'price' => 180.00, 'category' => 'Drugs and Medicine'],
            ['description' => 'LOSARTAN POTASSIUM, 50mg Film-Coated Tablet', 'unit' => 'box', 'price' => 390.00, 'category' => 'Drugs and Medicine'],
            ['description' => 'METFORMIN HCl, 500mg Tablet (Box of 100)', 'unit' => 'box', 'price' => 260.00, 'category' => 'Drugs and Medicine'],
            ['description' => 'THHN/THWN COPPER WIRE #12 STRANDED (150M/BOX)', 'unit' => 'box', 'price' => 4850.00, 'category' => 'Electrical Supply'],
            ['description' => 'LED BULB 15W DAYLIGHT E27 ENERGY SAVER', 'unit' => 'pc', 'price' => 165.00, 'category' => 'Electrical Supply'],
            ['description' => 'CIRCUIT BREAKER 30A 2-POLE BOLT-ON', 'unit' => 'pc', 'price' => 680.00, 'category' => 'Electrical Supply'],
            ['description' => 'DUPLEX CONVENIENCE OUTLET WITH GROUND FLUSH TYPE', 'unit' => 'set', 'price' => 145.00, 'category' => 'Electrical Supply'],
            ['description' => 'COMMERCIAL WELL-MILLED RICE, 50KG/SACK', 'unit' => 'sack', 'price' => 2650.00, 'category' => 'Food Supply'],
            ['description' => 'CANNED SARDINES IN TOMATO SAUCE 155G (TRAY OF 100)', 'unit' => 'case', 'price' => 2450.00, 'category' => 'Food Supply'],
            ['description' => 'DISTILLED DRINKING WATER 500ML BOTTLE (24/CASE)', 'unit' => 'case', 'price' => 360.00, 'category' => 'Food Supply'],
            ['description' => 'ACCOUNTABLE FORM NO. 51 (OFFICIAL RECEIPT PAD)', 'unit' => 'stub', 'price' => 125.00, 'category' => 'Forms'],
            ['description' => 'BOND PAPER A4 80GSM SUB-20 ULTRA WHITE (500 SHEETS)', 'unit' => 'ream', 'price' => 245.00, 'category' => 'Forms'],
            ['description' => 'BOND PAPER LEGAL 8.5 X 13 80GSM SUB-20 (500 SHEETS)', 'unit' => 'ream', 'price' => 275.00, 'category' => 'Forms'],
        ];

        foreach ($commonItemsData as $item) {
            CommonItem::updateOrCreate(['description' => $item['description']], $item);
        }

        // 5. Seed BAC Members
        $bacMembers = [
            ['name' => 'Atty. Gregorio R. Estrada, CPA', 'position' => 'BAC Chairperson', 'department' => 'CITY LEGAL OFFICE', 'status' => 'Active'],
            ['name' => 'Engr. Roberto Villanueva', 'position' => 'BAC Vice-Chairperson', 'department' => "CITY ENGINEER'S OFFICE", 'status' => 'Active'],
            ['name' => 'Dr. Maria Lourdes P. Aquino', 'position' => 'BAC Member', 'department' => 'CITY HEALTH OFFICE', 'status' => 'Active'],
            ['name' => 'Vicente M. Solis, EnP', 'position' => 'BAC Member', 'department' => 'CITY PLANNING AND DEVELOPMENT OFFICE', 'status' => 'Active'],
            ['name' => 'Lorna B. Caballes', 'position' => 'BAC Member', 'department' => 'CITY GENERAL SERVICES OFFICE', 'status' => 'Active'],
            ['name' => 'Atty. Maria Clara Santos', 'position' => 'Head, BAC Secretariat', 'department' => 'BAC SECRETARIAT OFFICE', 'status' => 'Active'],
        ];
        foreach ($bacMembers as $bm) {
            BacMember::updateOrCreate(['name' => $bm['name']], $bm);
        }

        // 6. Seed Purchase Requests matching the exact screenshots + lifecycle stages
        $prsData = [
            // Exact 5 rows from RFQ Dashboard screenshot (1000157759.jpg)
            [
                'pr_no' => '26-07-3161',
                'department' => "CITY MAYOR'S OFFICE",
                'section' => 'ICT',
                'control_no' => 'CMO-ICT-2026-071',
                'dated' => '10/28/2026',
                'requested_by' => 'Howard Tresplacios',
                'description' => 'Procurement of Enterprise Network Switches, Uninterruptible Power Supply, and Structured Cabling Materials for City Hall ICT Modernization',
                'purpose' => 'For upgrading the LGU fiber backbone and server room reliability at Digos City Hall.',
                'total_amount' => 148500.00,
                'status' => 'Awaiting Quotations',
                'rfq_date_prepared' => '2026-10-29',
                'rfq_date_opening' => '2026-11-05',
                'rfq_mode' => 'Small Value Procurement',
                'bac_resolution' => '3161',
                'po_date' => '2026-11-05',
                'delivery_term' => '7',
                'rfq_status' => 'Awaiting Quotations',
                'supplier_id' => $suppliers[0]->id,
            ],
            [
                'pr_no' => '26-08-3379',
                'department' => 'CITY ENVIRONMENT AND NATURAL RESOURCES OFFICE',
                'section' => 'ENVIRONMENT AND NATURAL RESOURCES SERVICES',
                'control_no' => 'CENRO-2026-088',
                'dated' => '10/28/2026',
                'requested_by' => 'Juan Dela Cruz',
                'description' => 'Supply and Delivery of Materials for Materials Recovery Facility (MRF) Rehabilitation and Solid Waste Segregation Bins',
                'purpose' => 'Ecological solid waste management program implementation across Digos City barangays.',
                'total_amount' => 94250.00,
                'status' => 'Awaiting Quotations',
                'rfq_date_prepared' => '2026-10-29',
                'rfq_date_opening' => '2026-11-05',
                'rfq_mode' => 'Small Value Procurement',
                'bac_resolution' => '3379',
                'po_date' => '2026-11-05',
                'delivery_term' => '7',
                'rfq_status' => 'Awaiting Quotations',
                'supplier_id' => $suppliers[1]->id,
            ],
            [
                'pr_no' => '26-09-3529',
                'department' => 'OFFICE OF THE CITY AGRICULTURIST',
                'section' => 'SUPPORT TO FISHLANDING OPERATION PROGRAM 9999-212',
                'control_no' => 'OCA-2026-114',
                'dated' => '10/29/2026',
                'requested_by' => 'Engr. Teodoro Medina',
                'description' => 'Procurement of Marine Hardware, Heavy Duty Weighing Scales, and Insulated Fish Containers for Fishlanding Operations',
                'purpose' => 'Support to coastal fisherfolk and fishlanding monitoring station in Digos City.',
                'total_amount' => 182400.00,
                'status' => 'Awaiting Quotations',
                'rfq_date_prepared' => '2026-10-29',
                'rfq_date_opening' => '2026-11-05',
                'rfq_mode' => 'Small Value Procurement',
                'bac_resolution' => '3529',
                'po_date' => '2026-11-05',
                'delivery_term' => '7',
                'rfq_status' => 'Awaiting Quotations',
                'supplier_id' => $suppliers[2]->id,
            ],
            [
                'pr_no' => '26-09-3679',
                'department' => "CITY ENGINEER'S OFFICE",
                'section' => 'MAINTENANCE SECTION',
                'control_no' => 'CEO-2026-309',
                'dated' => '10/29/2026',
                'requested_by' => 'Engr. Roberto Villanueva',
                'description' => 'Supply and Delivery of Portland Cement, Deformed Reinforcing Bars, and Common Wire Nails for Drainage Canal Repair',
                'purpose' => 'Urgent repair of public drainage system along Rizal Avenue, Digos City.',
                'total_amount' => 215800.00,
                'status' => 'Awaiting Quotations',
                'rfq_date_prepared' => '2026-10-29',
                'rfq_date_opening' => '2026-11-05',
                'rfq_mode' => 'Small Value Procurement',
                'bac_resolution' => '3679',
                'po_date' => '2026-11-05',
                'delivery_term' => '1',
                'rfq_status' => 'Awaiting Quotations',
                'supplier_id' => $suppliers[0]->id,
            ],
            [
                'pr_no' => '26-09-3708',
                'department' => 'CITY ENVIRONMENT AND NATURAL RESOURCES OFFICE',
                'section' => 'ENVIRONMENT AND NATURAL RESOURCES SERVICES',
                'control_no' => 'CENRO-2026-095',
                'dated' => '10/29/2026',
                'requested_by' => 'Juan Dela Cruz',
                'description' => 'Purchase of Urban Greening Tools, Electrical Floodlights, and Tree Guard Fabrication Supplies',
                'purpose' => 'City Parks and Plaza beautification and urban forestry maintenance.',
                'total_amount' => 67900.00,
                'status' => 'Awaiting Quotations',
                'rfq_date_prepared' => '2026-10-29',
                'rfq_date_opening' => '2026-10-30',
                'rfq_mode' => 'Small Value Procurement',
                'bac_resolution' => '3708',
                'po_date' => '2026-10-30',
                'delivery_term' => '2',
                'rfq_status' => 'Awaiting Quotations',
                'supplier_id' => $suppliers[4]->id,
            ],
            // Pending Approval PRs (for View PRs approval workflow)
            [
                'pr_no' => '26-11-4102',
                'department' => 'CITY HEALTH OFFICE',
                'section' => 'PHARMACY & MEDICAL SERVICES',
                'control_no' => 'CHO-2026-412',
                'dated' => '11/08/2026',
                'requested_by' => 'Dr. Elena Morales',
                'description' => 'Procurement of Essential Medicines (Acetylcysteine 200mg, Amlodipine 10mg, Amoxicillin 500mg) for Rural Health Units',
                'purpose' => 'Replenishment of free maintenance and primary care medicines for indigent residents of Digos City.',
                'total_amount' => 312500.00,
                'status' => 'Pending Approval',
                'rfq_date_prepared' => '2026-11-09',
                'rfq_date_opening' => '2026-11-16',
                'rfq_mode' => 'Small Value Procurement',
                'bac_resolution' => '4102',
                'po_date' => '2026-11-18',
                'delivery_term' => '7',
                'rfq_status' => 'Pending Approval',
                'supplier_id' => $suppliers[2]->id,
            ],
            [
                'pr_no' => '26-11-4109',
                'department' => 'CITY DISASTER RISK REDUCTION AND MANAGEMENT OFFICE',
                'section' => 'EMERGENCY OPERATIONS CENTER',
                'control_no' => 'CDRRMO-2026-198',
                'dated' => '11/09/2026',
                'requested_by' => 'arnel.rescuer',
                'description' => 'Emergency Stockpile of Commercial Rice (50kg), Canned Goods, and Distilled Water for Calamity Response',
                'purpose' => 'Pre-positioned relief goods for rapid disaster response operations.',
                'total_amount' => 485000.00,
                'status' => 'Pending Approval',
                'rfq_date_prepared' => '2026-11-10',
                'rfq_date_opening' => '2026-11-17',
                'rfq_mode' => 'Small Value Procurement',
                'bac_resolution' => '4109',
                'po_date' => '2026-11-19',
                'delivery_term' => '5',
                'rfq_status' => 'Pending Approval',
                'supplier_id' => $suppliers[4]->id,
            ],
            // Ready for Abstract PRs
            [
                'pr_no' => '26-06-2890',
                'department' => "CITY MAYOR'S OFFICE",
                'section' => 'ADMINISTRATIVE DIVISION',
                'control_no' => 'CMO-ADM-2026-044',
                'dated' => '10/14/2026',
                'requested_by' => 'Howard Tresplacios',
                'description' => 'Supply and Delivery of Office Bond Paper A4/Legal and Accountable Forms for City Hall Operations',
                'purpose' => 'Q4 administrative supplies for City Mayor’s Office frontline services.',
                'total_amount' => 76400.00,
                'status' => 'Ready for Abstract',
                'rfq_date_prepared' => '2026-10-15',
                'rfq_date_opening' => '2026-10-22',
                'rfq_mode' => 'Small Value Procurement',
                'bac_resolution' => '2890',
                'po_date' => '2026-10-25',
                'delivery_term' => '7',
                'rfq_status' => 'Completed',
                'supplier_id' => $suppliers[0]->id,
            ],
            [
                'pr_no' => '26-06-2915',
                'department' => 'CITY GENERAL SERVICES OFFICE',
                'section' => 'PROPERTY & SUPPLY MANAGEMENT',
                'control_no' => 'CGSO-2026-211',
                'dated' => '10/16/2026',
                'requested_by' => 'Lorna B. Caballes',
                'description' => 'Procurement of Electrical Lighting Fixtures, LED Bulbs, and Circuit Breakers for Public Market Maintenance',
                'purpose' => 'Re-lighting and electrical safety compliance of Digos City Mega Market.',
                'total_amount' => 129600.00,
                'status' => 'Ready for Abstract',
                'rfq_date_prepared' => '2026-10-18',
                'rfq_date_opening' => '2026-10-24',
                'rfq_mode' => 'Small Value Procurement',
                'bac_resolution' => '2915',
                'po_date' => '2026-10-27',
                'delivery_term' => '7',
                'rfq_status' => 'Completed',
                'supplier_id' => $suppliers[5]->id,
            ],
            // Endorsed for PO & Completed PO PRs (populates Abstract Completed, PO Ready, RIS, ICS/PAR, IAR)
            [
                'pr_no' => '26-05-2410',
                'department' => "CITY MAYOR'S OFFICE",
                'section' => 'PUBLIC INFORMATION OFFICE',
                'control_no' => 'CMO-PIO-2026-019',
                'dated' => '10/02/2026',
                'requested_by' => 'Howard Tresplacios',
                'description' => 'Acquisition of High-Speed Document Scanners and Workstations for E-Governance Archiving',
                'purpose' => 'Digitization of public records and BAC procurement archives.',
                'total_amount' => 245000.00,
                'status' => 'Endorsed for PO',
                'rfq_date_prepared' => '2026-10-03',
                'rfq_date_opening' => '2026-10-10',
                'rfq_mode' => 'Small Value Procurement',
                'bac_resolution' => '2410',
                'po_date' => '2026-10-12',
                'po_no' => 'PO-2026-10-2410',
                'po_status' => 'Endorsed for PO',
                'delivery_term' => '15',
                'rfq_status' => 'Completed',
                'supplier_id' => $suppliers[3]->id,
                'ris_no' => 'RIS-2026-10-089',
                'sai_no' => 'SAI-2026-089',
                'responsibility_center' => '1011-CMO-ICT',
                'ris_code' => '5-02-03-010',
                'ris_status' => 'Awaiting RIS Details',
                'charge_invoice_no' => 'CI-88412',
                'charge_invoice_date' => '2026-10-20',
                'iar_status' => 'Awaiting Invoice Details',
            ],
            [
                'pr_no' => '26-05-2388',
                'department' => 'CITY SOCIAL WELFARE AND DEVELOPMENT OFFICE',
                'section' => 'SOCIAL PROTECTION UNIT',
                'control_no' => 'CSWDO-2026-150',
                'dated' => '09/28/2026',
                'requested_by' => 'fe.socialwelfare',
                'description' => 'Supply and Delivery of Assistive Devices (Wheelchairs, Crutches) and Medical Kits for Senior Citizens & PWDs',
                'purpose' => 'Distribution to qualified indigent senior citizens in Digos City.',
                'total_amount' => 198000.00,
                'status' => 'Completed PO',
                'rfq_date_prepared' => '2026-09-29',
                'rfq_date_opening' => '2026-10-06',
                'rfq_mode' => 'Small Value Procurement',
                'bac_resolution' => '2388',
                'po_date' => '2026-10-08',
                'po_no' => 'PO-2026-10-2388',
                'po_status' => 'Completed PO',
                'delivery_term' => '7',
                'rfq_status' => 'Completed',
                'supplier_id' => $suppliers[0]->id,
                'ris_no' => 'RIS-2026-10-044',
                'sai_no' => 'SAI-2026-044',
                'responsibility_center' => '7611-CSWDO',
                'ris_code' => '5-02-99-080',
                'ris_status' => 'Completed RIS',
                'charge_invoice_no' => 'SI-2026-9910',
                'charge_invoice_date' => '2026-10-15',
                'iar_status' => 'Inspected & Accepted',
            ],
        ];

        $createdPrs = [];
        foreach ($prsData as $prData) {
            $pr = PurchaseRequest::updateOrCreate(['pr_no' => $prData['pr_no']], $prData);
            $createdPrs[$pr->pr_no] = $pr;

            if ($pr->items()->count() === 0) {
                PurchaseRequestItem::create([
                    'purchase_request_id' => $pr->id,
                    'category' => 'Drugs and Medicine',
                    'item_description' => 'ACETYLCYSTEINE, 200mg Granules for Solution',
                    'qty' => 100,
                    'unit' => 'sachet',
                    'unit_cost' => 14.50,
                    'amount' => 1450.00,
                ]);
                PurchaseRequestItem::create([
                    'purchase_request_id' => $pr->id,
                    'category' => 'Construction Supply',
                    'item_description' => 'PORTLAND CEMENT, 40KG PREMIUM',
                    'qty' => 50,
                    'unit' => 'bag',
                    'unit_cost' => 265.00,
                    'amount' => 13250.00,
                ]);
            }
        }

        // 7. Seed BAC Pre-Screener ML Submissions & Document Scorecards
        $mlService = new BacPreScreenerMlService();

        // Submission 1: Fully Eligible & Verified (Davao Del Sur Med & Const Supply Inc.)
        $sub1 = BidSubmission::updateOrCreate(
            ['submission_code' => 'BAC-ML-2026-001'],
            [
                'purchase_request_id' => $createdPrs['26-07-3161']->id,
                'supplier_id' => $suppliers[0]->id,
                'user_id' => $bidderUser->id,
                'bidder_name' => 'Davao Del Sur Med & Const Supply Inc.',
                'tin_number' => '008-412-991-000',
                'bid_amount' => 144800.00,
                'overall_status' => 'ELIGIBLE FOR BID OPENING (PASSED)',
                'overall_confidence' => 98.4,
                'admin_remarks' => 'All 4 RA 9184 Class "A" & Omnibus Sworn Statement clauses verified by Linear SVC + Rule-Augmented NLP.',
                'reviewed_by' => 'Atty. Maria Clara Santos',
                'reviewed_at' => now()->subHours(3),
            ]
        );

        if ($sub1->documents()->count() === 0) {
            $docs1 = [
                ['file' => 'PhilGEPS_Platinum_Cert_DavaoDelSurMed_2026.pdf', 'type' => 'PhilGEPS Platinum Certificate of Registration'],
                ['file' => 'Digos_LGU_Mayors_Business_Permit_2026.pdf', 'type' => 'Mayor’s / Business Permit (Digos City / LGU)'],
                ['file' => 'BIR_Tax_Clearance_EO398_Valid2026.pdf', 'type' => 'BIR Tax Clearance Certificate'],
                ['file' => 'Omnibus_Sworn_Statement_Signed_Notarized_2026.pdf', 'type' => 'Omnibus Sworn Statement (OSS)'],
            ];
            foreach ($docs1 as $d) {
                $analysis = $mlService->analyzeDocument($d['file'], '', $d['type'], $mlSettings);
                BidDocument::create(array_merge($analysis, ['bid_submission_id' => $sub1->id]));
            }
        }

        // Submission 2: Deficient / Flagged Before Opening (Mt. Apo Builders & General Merchandise)
        $sub2 = BidSubmission::updateOrCreate(
            ['submission_code' => 'BAC-ML-2026-002'],
            [
                'purchase_request_id' => $createdPrs['26-08-3379']->id,
                'supplier_id' => $suppliers[1]->id,
                'user_id' => null,
                'bidder_name' => 'Mt. Apo Builders & General Merchandise',
                'tin_number' => '004-819-221-000',
                'bid_amount' => 91500.00,
                'overall_status' => 'DEFICIENT / FLAGGED BEFORE OPENING',
                'overall_confidence' => 95.8,
                'admin_remarks' => 'Flagged by Pre-Screener: Omnibus Sworn Statement is missing Paragraph 8 (Anti-Bribery / Pecuniary Interest Affirmation) and Mayor\'s Permit shows 2024 expiration.',
                'reviewed_by' => 'Atty. Maria Clara Santos',
                'reviewed_at' => now()->subHours(1),
            ]
        );

        if ($sub2->documents()->count() === 0) {
            $docs2 = [
                ['file' => 'PhilGEPS_Platinum_MtApoBuilders_2026.pdf', 'type' => 'PhilGEPS Platinum Certificate of Registration'],
                ['file' => 'Mayors_Permit_MtApo_EXPIRED_2024.pdf', 'type' => 'Mayor’s / Business Permit (Digos City / LGU)'],
                ['file' => 'BIR_Tax_Clearance_MtApo_2026.pdf', 'type' => 'BIR Tax Clearance Certificate'],
                ['file' => 'Omnibus_Sworn_Statement_MISSING_CLAUSE_MtApo.pdf', 'type' => 'Omnibus Sworn Statement (OSS)'],
            ];
            foreach ($docs2 as $d) {
                $analysis = $mlService->analyzeDocument($d['file'], '', $d['type'], $mlSettings);
                BidDocument::create(array_merge($analysis, ['bid_submission_id' => $sub2->id]));
            }
        }

        // Submission 3: Eligible (Digos Prime Pharma & Medical Corp.)
        $sub3 = BidSubmission::updateOrCreate(
            ['submission_code' => 'BAC-ML-2026-003'],
            [
                'purchase_request_id' => $createdPrs['26-09-3529']->id,
                'supplier_id' => $suppliers[2]->id,
                'user_id' => null,
                'bidder_name' => 'Digos Prime Pharma & Medical Corp.',
                'tin_number' => '009-331-784-000',
                'bid_amount' => 179000.00,
                'overall_status' => 'ELIGIBLE FOR BID OPENING (PASSED)',
                'overall_confidence' => 97.9,
                'admin_remarks' => 'Verified compliant with RA 9184 Section 23.1 & 25.3 requirements.',
                'reviewed_by' => 'Howard Tresplacios',
                'reviewed_at' => now()->subMinutes(40),
            ]
        );

        if ($sub3->documents()->count() === 0) {
            $docs3 = [
                ['file' => 'PhilGEPS_Platinum_DigosPrimePharma.pdf', 'type' => 'PhilGEPS Platinum Certificate of Registration'],
                ['file' => 'Mayors_Business_Permit_DigosPrime_2026.pdf', 'type' => 'Mayor’s / Business Permit (Digos City / LGU)'],
                ['file' => 'BIR_TCC_DigosPrimePharma_2026.pdf', 'type' => 'BIR Tax Clearance Certificate'],
                ['file' => 'Omnibus_Sworn_Statement_DigosPrime_2026.pdf', 'type' => 'Omnibus Sworn Statement (OSS)'],
            ];
            foreach ($docs3 as $d) {
                $analysis = $mlService->analyzeDocument($d['file'], '', $d['type'], $mlSettings);
                BidDocument::create(array_merge($analysis, ['bid_submission_id' => $sub3->id]));
            }
        }
    }
}
