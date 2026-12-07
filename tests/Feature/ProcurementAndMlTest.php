<?php

use App\Models\BidSubmission;
use App\Models\PurchaseRequest;
use App\Models\User;
use App\Services\BacPreScreenerMlService;
use Database\Seeders\DatabaseSeeder;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);
});

it('renders the landing page and authentication portal', function () {
    $this->get('/')->assertSuccessful();
    $this->get('/portal-auth')->assertSuccessful();
});

it('renders all core Digos City LGU procurement modules', function () {
    $admin = User::where('email', 'howard@egovdigos.com')->first();
    $this->actingAs($admin);

    $this->get('/dashboard')->assertSuccessful();
    $this->get('/pr/create')->assertSuccessful();
    $this->get('/pr/list')->assertSuccessful();
    $this->get('/pr/common-items')->assertSuccessful();
    $this->get('/rfq')->assertSuccessful();
    $this->get('/bac-pre-screener')->assertSuccessful();
    $this->get('/suppliers/list')->assertSuccessful();
    $this->get('/suppliers/bidder-submissions')->assertSuccessful();
    $this->get('/abstract/dashboard')->assertSuccessful();
    $this->get('/po/ready')->assertSuccessful();
    $this->get('/ris/dashboard')->assertSuccessful();
    $this->get('/icspar/dashboard')->assertSuccessful();
    $this->get('/iar/dashboard')->assertSuccessful();
    $this->get('/admin/users')->assertSuccessful();
    $this->get('/admin/user/new')->assertSuccessful();
    $this->get('/pr/dashboard')->assertSuccessful();
    $this->get('/change-password')->assertSuccessful();
});

it('classifies RA 9184 documents via TF-IDF + Linear SVC and verifies mandatory clauses via NLP', function () {
    $ml = new BacPreScreenerMlService();

    // 1. Test Compliant Omnibus Sworn Statement
    $compliantOss = $ml->analyzeDocument(
        'Omnibus_Sworn_Statement_2026.pdf',
        'OMNIBUS SWORN STATEMENT (AFFIDAVIT) duly sworn depose and state: 1. The Bidder is not "blacklisted" or barred from bidding by the Government of the Philippines. 2. The Bidder is not related to the Head of the Procuring Entity, members of the BAC, TWG, and Secretariat. 3. The Bidder did not give or pay directly or indirectly any commission, amount, fee, or any form of consideration, pecuniary or otherwise. SUBSCRIBED AND SWORN Notary Public Doc. No. 418. Valid until: December 31, 2026.',
        'Omnibus Sworn Statement (OSS)'
    );

    expect($compliantOss['predicted_class'])->toBe('Omnibus Sworn Statement (OSS)')
        ->and($compliantOss['confidence_score'])->toBeGreaterThan(85.0)
        ->and($compliantOss['status'])->toBe('Verified');

    // 2. Test Deficient Omnibus Sworn Statement (Missing Anti-Bribery Clause)
    $deficientOss = $ml->analyzeDocument(
        'Omnibus_Sworn_Statement_Deficient.pdf',
        'OMNIBUS SWORN STATEMENT (AFFIDAVIT) duly sworn depose and state: 1. The Bidder is not "blacklisted" or barred from bidding. 2. The Bidder is not related to the Head of the Procuring Entity. SUBSCRIBED AND SWORN Notary Public.',
        'Omnibus Sworn Statement (OSS)'
    );

    expect($deficientOss['predicted_class'])->toBe('Omnibus Sworn Statement (OSS)')
        ->and($deficientOss['status'])->toBe('Missing Clause');
});

it('submits a bid envelope to the BAC Pre-Screener and generates a scorecard', function () {
    $bidder = User::where('email', 'bidder@supplier.com')->first();
    $pr = PurchaseRequest::first();

    $response = $this->actingAs($bidder)->post('/bac-pre-screener/submit', [
        'purchase_request_id' => $pr->id,
        'bidder_name' => 'Davao Del Sur Med & Const Supply Inc.',
        'tin_number' => '008-412-991-000',
        'bid_amount' => 142000.00,
        'documents' => [
            [
                'filename' => 'PhilGEPS_Platinum_2026.pdf',
                'expected_type' => 'PhilGEPS Platinum Certificate of Registration',
                'extracted_text' => 'PHILGEPS PLATINUM MEMBERSHIP Certificate of Registration and Membership Annex "A" Valid until: December 31, 2026.',
            ],
            [
                'filename' => 'Mayors_Permit_2026.pdf',
                'expected_type' => 'Mayor’s / Business Permit (Digos City / LGU)',
                'extracted_text' => "OFFICE OF THE CITY MAYOR LUNGSOD NG DIGOS Business Permit hereby granted this PERMIT TO OPERATE Valid until: December 31, 2026.",
            ],
            [
                'filename' => 'BIR_Tax_Clearance_2026.pdf',
                'expected_type' => 'BIR Tax Clearance Certificate',
                'extracted_text' => 'BUREAU OF INTERNAL REVENUE Tax Clearance Executive Order No. 398 no delinquent tax liabilities Valid until: December 31, 2026.',
            ],
            [
                'filename' => 'Omnibus_Sworn_Statement_2026.pdf',
                'expected_type' => 'Omnibus Sworn Statement (OSS)',
                'extracted_text' => 'OMNIBUS SWORN STATEMENT duly sworn depose and state not blacklisted or barred from bidding. not related to the Head of the Procuring Entity. did not give or pay directly or indirectly any commission, amount, fee, or pecuniary consideration. SUBSCRIBED AND SWORN Notary Public Doc. No. 11. Valid until: December 31, 2026.',
            ],
        ],
    ]);

    $response->assertRedirect();
    $latest = BidSubmission::latest('id')->first();
    expect($latest->overall_status)->toBe('ELIGIBLE FOR BID OPENING (PASSED)');
});

