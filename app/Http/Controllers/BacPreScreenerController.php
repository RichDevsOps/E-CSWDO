<?php

namespace App\Http\Controllers;

use App\Models\BidDocument;
use App\Models\BidSubmission;
use App\Models\MlSetting;
use App\Models\PurchaseRequest;
use App\Models\Supplier;
use App\Services\BacPreScreenerMlService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BacPreScreenerController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $mlSettings = MlSetting::first() ?? MlSetting::create([
            'confidence_threshold' => 85.00,
            'strict_clause_check' => true,
            'require_valid_dates' => true,
            'vectorizer_ngram_range' => '(1, 2) Unigram + Bigram TF-IDF',
            'classifier_c_param' => 'C=1.0 LinearSVC (Platt Calibrated)',
        ]);

        $openRfqs = PurchaseRequest::orderByDesc('id')->get();

        $submissionsQuery = BidSubmission::with(['purchaseRequest', 'documents', 'supplier'])
            ->orderByDesc('id');

        $submissions = $submissionsQuery->get();
        $trashedSubmissions = BidSubmission::onlyTrashed()
            ->with(['purchaseRequest', 'documents', 'supplier'])
            ->orderByDesc('deleted_at')
            ->get();

        return Inertia::render('bac-pre-screener', [
            'submissions' => $submissions,
            'trashedSubmissions' => $trashedSubmissions,
            'openRfqs' => $openRfqs,
            'mlSettings' => $mlSettings,
            'statutoryDocs' => BacPreScreenerMlService::DOC_TYPES,
        ]);
    }

    /**
     * Run TF-IDF + Linear SVC + Rule-Augmented NLP on uploaded PDFs or sample envelopes
     * and persist a BidSubmission + BidDocuments scorecard.
     */
    public function storeSubmission(Request $request, BacPreScreenerMlService $mlService): RedirectResponse
    {
        $validated = $request->validate([
            'purchase_request_id' => ['required', 'exists:purchase_requests,id'],
            'bidder_name' => ['required', 'string', 'max:255'],
            'tin_number' => ['nullable', 'string', 'max:100'],
            'bid_amount' => ['required', 'numeric', 'min:0'],
            'documents' => ['required', 'array', 'min:1'],
            'documents.*.filename' => ['required', 'string'],
            'documents.*.expected_type' => ['nullable', 'string'],
            'documents.*.extracted_text' => ['nullable', 'string'],
        ]);

        $user = $request->user();
        $mlSettings = MlSetting::first();
        $supplier = Supplier::where('user_id', $user?->id)
            ->orWhere('name', $validated['bidder_name'])
            ->first();

        $nextNum = BidSubmission::count() + 1;
        $code = sprintf('BAC-ML-2026-%03d', $nextNum);
        while (BidSubmission::where('submission_code', $code)->exists()) {
            $nextNum++;
            $code = sprintf('BAC-ML-2026-%03d', $nextNum);
        }

        $analyzedDocs = [];
        $totalConf = 0.0;
        $hasDeficiency = false;
        $coveredStatutoryTypes = [];

        foreach ($validated['documents'] as $docInput) {
            $result = $mlService->analyzeDocument(
                $docInput['filename'],
                $docInput['extracted_text'] ?? '',
                $docInput['expected_type'] ?? null,
                $mlSettings
            );

            $analyzedDocs[] = $result;
            $totalConf += $result['confidence_score'];

            if ($result['status'] !== 'Verified') {
                $hasDeficiency = true;
            } else {
                $coveredStatutoryTypes[$result['predicted_class']] = true;
            }
        }

        // Check if all 4 statutory documents are present and verified
        if (count($coveredStatutoryTypes) < 4) {
            $hasDeficiency = true;
        }

        $avgConfidence = count($analyzedDocs) > 0 ? round($totalConf / count($analyzedDocs), 1) : 0.0;
        $overallStatus = $hasDeficiency
            ? 'DEFICIENT / FLAGGED BEFORE OPENING'
            : 'ELIGIBLE FOR BID OPENING (PASSED)';

        $submission = BidSubmission::create([
            'submission_code' => $code,
            'purchase_request_id' => $validated['purchase_request_id'],
            'supplier_id' => $supplier?->id,
            'user_id' => $user?->id,
            'bidder_name' => $validated['bidder_name'],
            'tin_number' => $validated['tin_number'] ?? ($user?->tin_number ?? '008-412-991-000'),
            'bid_amount' => $validated['bid_amount'],
            'overall_status' => $overallStatus,
            'overall_confidence' => $avgConfidence,
            'admin_remarks' => $hasDeficiency
                ? 'Automated Pre-Screener Alert: Missing statutory document or mandatory RA 9184 clause/validity deficiency detected.'
                : 'Automated Pre-Screener Passed: All 4 RA 9184 statutory documents and OSS clauses verified.',
        ]);

        foreach ($analyzedDocs as $docData) {
            BidDocument::create(array_merge($docData, [
                'bid_submission_id' => $submission->id,
            ]));
        }

        return back()->with('success', "Bid Envelope {$code} analyzed via TF-IDF + Linear SVC + Rule-Augmented NLP.");
    }

    /**
     * Admin / Super Admin action on a submission scorecard:
     * Approve Eligibility, Flag & Notify Bidder, or Super Admin Override.
     */
    public function updateStatus(Request $request, BidSubmission $submission): RedirectResponse
    {
        $validated = $request->validate([
            'overall_status' => ['required', 'string'],
            'admin_remarks' => ['nullable', 'string'],
        ]);

        $submission->update([
            'overall_status' => $validated['overall_status'],
            'admin_remarks' => $validated['admin_remarks'] ?? $submission->admin_remarks,
            'reviewed_by' => $request->user()?->name ?? 'Howard Tresplacios',
            'reviewed_at' => now(),
        ]);

        return back()->with('success', "Scorecard {$submission->submission_code} updated.");
    }

    /**
     * Super Admin configuration for ML model thresholds & NLP clause verification rules.
     */
    public function updateMlSettings(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'confidence_threshold' => ['required', 'numeric', 'min:50', 'max:99'],
            'strict_clause_check' => ['required', 'boolean'],
            'require_valid_dates' => ['required', 'boolean'],
        ]);

        $settings = MlSetting::first();
        if ($settings) {
            $settings->update($validated);
        } else {
            MlSetting::create($validated);
        }

        return back()->with('success', 'ML Model Thresholds updated.');
    }

    public function deleteSubmission(BidSubmission $submission): RedirectResponse
    {
        $code = $submission->submission_code;
        $submission->delete();

        return back()->with('success', "Bid submission {$code} moved to Trash (Soft Deleted).");
    }

    public function restoreSubmission(int $id): RedirectResponse
    {
        $submission = BidSubmission::onlyTrashed()->findOrFail($id);
        $submission->restore();

        return back()->with('success', "Bid submission {$submission->submission_code} successfully retrieved and restored.");
    }

    /**
     * Bidder Submissions page under Suppliers menu (/suppliers/bidder-submissions)
     */
    public function bidderSubmissions(): Response
    {
        $submissions = BidSubmission::with(['purchaseRequest', 'documents', 'supplier'])
            ->orderByDesc('id')
            ->get();

        return Inertia::render('bidder-submissions', [
            'submissions' => $submissions,
        ]);
    }
}

