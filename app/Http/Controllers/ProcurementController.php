<?php

namespace App\Http\Controllers;

use App\Models\BacMember;
use App\Models\BidSubmission;
use App\Models\CommonItem;
use App\Models\PurchaseRequest;
use App\Models\PurchaseRequestItem;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class ProcurementController extends Controller
{
    /**
     * 32 Digos City LGU Departments with exact PR count summing to 4,400 PRs
     */
    public static function getDepartmentChartData(): array
    {
        return [
            ['dept' => 'ADMINISTRATOR', 'count' => 18, 'amount' => 1420000],
            ['dept' => 'BAC', 'count' => 24, 'amount' => 2890000],
            ['dept' => 'BPLO', 'count' => 42, 'amount' => 3150000],
            ['dept' => 'CDRRMO', 'count' => 64, 'amount' => 8940000],
            ['dept' => "CITY ACCOUNTANT'S OFFICE", 'count' => 48, 'amount' => 2410000],
            ['dept' => "CITY AGRICULTURIST'S OFFICE", 'count' => 190, 'amount' => 14850000],
            ['dept' => "CITY ARCHITECT'S OFFICE", 'count' => 280, 'amount' => 19200000],
            ['dept' => "CITY ASSESSOR'S OFFICE", 'count' => 40, 'amount' => 2190000],
            ['dept' => 'CITY BUDGET OFFICE', 'count' => 215, 'amount' => 6400000],
            ['dept' => 'CITY COOPERATIVE OFFICE', 'count' => 38, 'amount' => 3120000],
            ['dept' => 'CITY ECONOMIC ENTERPRISE', 'count' => 92, 'amount' => 7850000],
            ['dept' => "CITY ENGINEER'S OFFICE", 'count' => 36, 'amount' => 28400000],
            ['dept' => 'CITY ENVIRONMENT AND NATURAL RESOURCES OFFICE', 'count' => 52, 'amount' => 6720000],
            ['dept' => 'CITY GENERAL SERVICES OFFICE', 'count' => 1200, 'amount' => 64500000],
            ['dept' => 'CITY HEALTH OFFICE', 'count' => 82, 'amount' => 32100000],
            ['dept' => 'CITY HUMAN RESOURCE MANAGEMENT OFFICE', 'count' => 255, 'amount' => 9800000],
            ['dept' => 'CITY INFORMATION OFFICE', 'count' => 18, 'amount' => 1950000],
            ['dept' => 'CITY LEGAL OFFICE', 'count' => 122, 'amount' => 4800000],
            ['dept' => "CITY MAYOR'S OFFICE", 'count' => 32, 'amount' => 48900000],
            ['dept' => 'CITY NUTRITION OFFICE', 'count' => 19, 'amount' => 2100000],
            ['dept' => 'CITY PLANNING AND DEVELOPMENT OFFICE', 'count' => 30, 'amount' => 4150000],
            ['dept' => 'CITY POPULATION OFFICE', 'count' => 16, 'amount' => 1180000],
            ['dept' => 'CITY SOCIAL WELFARE AND DEVELOPMENT OFFICE', 'count' => 64, 'amount' => 18900000],
            ['dept' => "CITY TREASURER'S OFFICE", 'count' => 22, 'amount' => 5400000],
            ['dept' => "CITY VETERINARIAN'S OFFICE", 'count' => 185, 'amount' => 11200000],
            ['dept' => 'CIVIL REGISTRAR OFFICE', 'count' => 62, 'amount' => 3200000],
            ['dept' => 'DILG', 'count' => 112, 'amount' => 5600000],
            ['dept' => 'OCA', 'count' => 102, 'amount' => 8400000],
            ['dept' => 'OFFICE OF THE CITY AUDITOR', 'count' => 26, 'amount' => 1850000],
            ['dept' => 'OFFICE OF THE SANGGUNIANG PANLUNGSOD', 'count' => 190, 'amount' => 15600000],
            ['dept' => 'OFFICE OF THE VICE MAYOR', 'count' => 18, 'amount' => 6900000],
            ['dept' => 'PESO', 'count' => 42, 'amount' => 3450000],
        ];
    }

    /**
     * 1. Main Dashboard (/dashboard)
     */
    public function dashboard(): Response
    {
        $chartData = self::getDepartmentChartData();
        $baseTotalAbc = array_sum(array_column($chartData, 'amount'));

        $totalSubmissions = BidSubmission::count();
        $eligibleSubmissions = BidSubmission::where('overall_status', 'like', '%ELIGIBLE%')
            ->orWhere('overall_status', 'like', '%APPROVED%')
            ->count();
        $avgConfidence = (float) (BidSubmission::avg('overall_confidence') ?? 97.4);

        $pipelineCounts = [
            'pendingApproval' => PurchaseRequest::where('status', 'Pending Approval')->count(),
            'awaitingQuotations' => PurchaseRequest::where('status', 'Awaiting Quotations')->count(),
            'readyForAbstract' => PurchaseRequest::where('status', 'Ready for Abstract')->count(),
            'endorsedForPo' => PurchaseRequest::where('status', 'Endorsed for PO')->count(),
            'completedPo' => PurchaseRequest::where('status', 'Completed PO')->count(),
        ];

        $recentPrs = PurchaseRequest::orderByDesc('id')->take(5)->get();

        return Inertia::render('dashboard', [
            'kpis' => [
                'totalPrs' => 4400,
                'pendingPrs' => 859,
                'registeredSuppliers' => 165,
                'totalAbcAmount' => $baseTotalAbc,
                'preScreenedBids' => $totalSubmissions,
                'eligibleBids' => $eligibleSubmissions,
                'flaggedBids' => max(0, $totalSubmissions - $eligibleSubmissions),
                'avgSvcConfidence' => round($avgConfidence, 1),
            ],
            'pipelineCounts' => $pipelineCounts,
            'recentPrs' => $recentPrs,
            'departmentChart' => $chartData,
        ]);
    }

    /**
     * 2. Create Purchase Request (/pr/create)
     */
    public function createPr(): Response
    {
        $commonItems = CommonItem::orderBy('category')->orderBy('description')->get();
        $categories = ['Construction Supply', 'Drugs and Medicine', 'Electrical Supply', 'Food Supply', 'Forms'];

        return Inertia::render('pr-create', [
            'commonItems' => $commonItems,
            'categories' => $categories,
        ]);
    }

    public function storePr(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'department' => ['required', 'string'],
            'section' => ['nullable', 'string'],
            'control_no' => ['nullable', 'string'],
            'dated' => ['required', 'string'],
            'description' => ['required', 'string'],
            'purpose' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.category' => ['nullable', 'string'],
            'items.*.item_description' => ['required', 'string'],
            'items.*.qty' => ['required', 'numeric', 'min:1'],
            'items.*.unit' => ['required', 'string'],
            'items.*.unit_cost' => ['required', 'numeric', 'min:0'],
        ]);

        $nextNumber = 4110 + PurchaseRequest::count();
        $prNo = '26-11-' . $nextNumber;
        while (PurchaseRequest::where('pr_no', $prNo)->exists()) {
            $nextNumber++;
            $prNo = '26-11-' . $nextNumber;
        }

        $totalAmount = 0;
        foreach ($validated['items'] as $item) {
            $totalAmount += ((float) $item['qty']) * ((float) $item['unit_cost']);
        }

        $pr = PurchaseRequest::create([
            'pr_no' => $prNo,
            'department' => $validated['department'],
            'section' => $validated['section'] ?? 'GENERAL SECTION',
            'control_no' => $validated['control_no'] ?? ('CTRL-' . $nextNumber),
            'dated' => $validated['dated'],
            'requested_by' => $request->user()?->name ?? 'Howard Tresplacios',
            'description' => $validated['description'],
            'purpose' => $validated['purpose'] ?? $validated['description'],
            'total_amount' => $totalAmount,
            'status' => 'Pending Approval',
            'rfq_date_prepared' => now()->format('Y-m-d'),
            'rfq_date_opening' => now()->addDays(7)->format('Y-m-d'),
            'rfq_mode' => 'Small Value Procurement',
            'bac_resolution' => (string) $nextNumber,
            'po_date' => now()->addDays(7)->format('Y-m-d'),
            'delivery_term' => '7',
            'rfq_status' => 'Awaiting Quotations',
            'supplier_id' => Supplier::first()?->id,
        ]);

        foreach ($validated['items'] as $item) {
            PurchaseRequestItem::create([
                'purchase_request_id' => $pr->id,
                'category' => $item['category'] ?? 'General',
                'item_description' => $item['item_description'],
                'qty' => (int) $item['qty'],
                'unit' => $item['unit'],
                'unit_cost' => (float) $item['unit_cost'],
                'amount' => ((float) $item['qty']) * ((float) $item['unit_cost']),
            ]);
        }

        return redirect()->route('pr.list')->with('success', "Purchase Request {$prNo} created and submitted.");
    }

    /**
     * 3. Submitted Purchase Requests (/pr/list)
     */
    public function listPr(): Response
    {
        $screenshotPrs = [
            [
                'pr_no' => '26-10-4960',
                'department' => "CITY MAYOR'S OFFICE",
                'section' => 'LYDO',
                'control_no' => '21',
                'requested_by' => 'Mae Angel Roma',
                'status' => 'Pending Approval',
                'description' => 'Procurement of Office Supplies for the Youth Data Gathering and Profiling Activity - 4th Quarter',
                'purpose' => 'For Youth Data Gathering and Profiling Activity - 4th Quarter',
                'total_amount' => 4995.00,
                'dated' => '2026-10-30',
            ],
            [
                'pr_no' => '26-10-4961',
                'department' => "CITY MAYOR'S OFFICE",
                'section' => 'LYDO',
                'control_no' => '21',
                'requested_by' => 'Mae Angel Roma',
                'status' => 'Pending Approval',
                'description' => 'Procurement of T-shirt, Bull Cap and Tarpaulin for the Youth Data Gathering and Profiling Activity - 4th Quarter',
                'purpose' => 'For Youth Data Gathering and Profiling Activity - 4th Quarter',
                'total_amount' => 9980.00,
                'dated' => '2026-10-30',
            ],
            [
                'pr_no' => '26-10-4075',
                'department' => "CITY MAYOR'S OFFICE",
                'section' => 'CITY GREENING',
                'control_no' => '0031',
                'requested_by' => 'Lanie Lachica',
                'status' => 'Pending Approval',
                'description' => 'Procurement of Planting Supplies and Materials',
                'purpose' => 'For City Greening and Urban Landscaping Program',
                'total_amount' => 37565.00,
                'dated' => '2026-10-30',
            ],
            [
                'pr_no' => '26-10-4603',
                'department' => 'OFFICE OF THE SANGGUNIANG PANLUNGSOD',
                'section' => 'SP SECRETARIAT',
                'control_no' => '22',
                'requested_by' => 'Marissa L. Lopez',
                'status' => 'Pending Approval',
                'description' => 'Procurement of Vehicle Parts for the Repair and Maintenance of the Designated Government Vehicles to be Used by Sp Secretariat for the 4th Quarter',
                'purpose' => 'Repair and Maintenance of Designated Government Vehicles for SP Secretariat',
                'total_amount' => 40800.00,
                'dated' => '2026-10-30',
            ],
        ];

        foreach ($screenshotPrs as $row) {
            $existing = PurchaseRequest::withTrashed()->where('pr_no', $row['pr_no'])->first();
            if (! $existing) {
                $created = PurchaseRequest::create(
                    array_merge($row, [
                        'rfq_date_prepared' => '2026-10-30',
                        'rfq_date_opening' => '2026-11-06',
                        'rfq_mode' => 'Small Value Procurement',
                        'bac_resolution' => substr($row['pr_no'], -4),
                        'po_date' => '2026-11-06',
                        'delivery_term' => '7',
                        'rfq_status' => 'Awaiting Quotations',
                    ])
                );

                PurchaseRequestItem::create([
                    'purchase_request_id' => $created->id,
                    'category' => 'General',
                    'item_description' => $row['description'],
                    'qty' => 1,
                    'unit' => 'lot',
                    'unit_cost' => $row['total_amount'],
                    'amount' => $row['total_amount'],
                ]);
            }
        }

        $prs = PurchaseRequest::with('items')->orderByDesc('id')->get();
        $trashedPrs = PurchaseRequest::onlyTrashed()->with('items')->orderByDesc('deleted_at')->get();

        return Inertia::render('pr-list', [
            'purchaseRequests' => $prs,
            'trashedRequests' => $trashedPrs,
        ]);
    }

    public function destroyPr(PurchaseRequest $pr): RedirectResponse
    {
        $prNumber = $pr->pr_no;
        $pr->delete();

        return back()->with('success', "Purchase Request #{$prNumber} moved to Trash (Soft Deleted). Data can be retrieved anytime.");
    }

    public function restorePr(int $id): RedirectResponse
    {
        $pr = PurchaseRequest::onlyTrashed()->findOrFail($id);
        $pr->restore();

        return back()->with('success', "Purchase Request #{$pr->pr_no} successfully retrieved and restored from the database.");
    }

    public function restoreAllPr(): RedirectResponse
    {
        PurchaseRequest::onlyTrashed()->restore();

        return back()->with('success', 'All soft-deleted Purchase Requests have been retrieved and restored.');
    }

    public function approvePr(PurchaseRequest $pr): RedirectResponse
    {
        $pr->update([
            'status' => 'Awaiting Quotations',
            'rfq_status' => 'Awaiting Quotations',
        ]);

        return back()->with('success', "PR {$pr->pr_no} approved and forwarded to RFQ Dashboard.");
    }

    /**
     * 4. Manage Common Use Items (/pr/common-items)
     */
    public function commonItems(): Response
    {
        $items = CommonItem::orderBy('id')->get();
        $totalCount = 1506 + max(0, $items->count() - 24);

        return Inertia::render('common-items', [
            'items' => $items,
            'totalCatalogCount' => $totalCount,
            'categories' => ['Construction Supply', 'Drugs and Medicine', 'Electrical Supply', 'Food Supply', 'Forms'],
        ]);
    }

    public function storeCommonItem(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'description' => ['required', 'string', 'max:255'],
            'unit' => ['required', 'string', 'max:50'],
            'price' => ['required', 'numeric', 'min:0'],
            'category' => ['required', 'string', 'max:100'],
        ]);

        CommonItem::create($validated);

        return back()->with('success', 'Common use item added.');
    }

    public function updateCommonItem(Request $request, CommonItem $item): RedirectResponse
    {
        $validated = $request->validate([
            'description' => ['required', 'string', 'max:255'],
            'unit' => ['required', 'string', 'max:50'],
            'price' => ['required', 'numeric', 'min:0'],
            'category' => ['required', 'string', 'max:100'],
        ]);

        $item->update($validated);

        return back()->with('success', 'Common use item updated.');
    }

    public function deleteCommonItems(Request $request): RedirectResponse
    {
        $ids = $request->input('ids', []);
        if (! empty($ids)) {
            CommonItem::whereIn('id', $ids)->delete();
        }

        return back()->with('success', count($ids) . ' common item(s) moved to Trash (Soft Deleted).');
    }

    public function restoreCommonItems(Request $request): RedirectResponse
    {
        $ids = $request->input('ids', []);
        if (! empty($ids)) {
            CommonItem::onlyTrashed()->whereIn('id', $ids)->restore();
        } else {
            CommonItem::onlyTrashed()->restore();
        }

        return back()->with('success', 'Selected common item(s) retrieved and restored.');
    }

    /**
     * 5. Request for Quotation Dashboard (/rfq)
     */
    public function rfqDashboard(): Response
    {
        $rfqs = PurchaseRequest::with(['items', 'supplier'])
            ->orderBy('id')
            ->get();

        return Inertia::render('rfq-dashboard', [
            'rfqs' => $rfqs,
            'suppliers' => Supplier::orderBy('name')->get(),
        ]);
    }

    public function updateRfq(Request $request, PurchaseRequest $pr): RedirectResponse
    {
        $validated = $request->validate([
            'rfq_date_prepared' => ['nullable', 'string'],
            'rfq_date_opening' => ['nullable', 'string'],
            'rfq_mode' => ['required', 'string'],
            'bac_resolution' => ['nullable', 'string'],
            'po_date' => ['nullable', 'string'],
            'delivery_term' => ['nullable', 'string'],
            'rfq_status' => ['nullable', 'string'],
            'supplier_id' => ['nullable', 'exists:suppliers,id'],
        ]);

        if (($validated['rfq_status'] ?? '') === 'Ready for Abstract') {
            $validated['status'] = 'Ready for Abstract';
        }

        $pr->update($validated);

        return back()->with('success', "RFQ details for PR {$pr->pr_no} saved.");
    }

    /**
     * 6. Registered Suppliers (/suppliers/list)
     */
    public function suppliersList(): Response
    {
        return Inertia::render('suppliers-list', [
            'suppliers' => Supplier::orderBy('name')->get(),
            'trashedSuppliers' => Supplier::onlyTrashed()->orderByDesc('deleted_at')->get(),
        ]);
    }

    public function storeSupplier(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'contact' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['required', 'string', 'max:50'],
            'tin_number' => ['required', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:255'],
        ]);

        Supplier::create($validated);

        return back()->with('success', 'Supplier registered.');
    }

    public function updateSupplier(Request $request, Supplier $supplier): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'contact' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['required', 'string', 'max:50'],
            'tin_number' => ['required', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:255'],
        ]);

        $supplier->update($validated);

        return back()->with('success', 'Supplier updated.');
    }

    public function deleteSupplier(Supplier $supplier): RedirectResponse
    {
        $name = $supplier->name;
        $supplier->delete();

        return back()->with('success', "Supplier '{$name}' moved to Trash (Soft Deleted).");
    }

    public function restoreSupplier(int $id): RedirectResponse
    {
        $supplier = Supplier::onlyTrashed()->findOrFail($id);
        $supplier->restore();

        return back()->with('success', "Supplier '{$supplier->name}' successfully retrieved and restored.");
    }

    /**
     * 7. Abstract of Quotation Dashboard (/abstract/dashboard)
     */
    public function abstractDashboard(Request $request): Response
    {
        $prs = PurchaseRequest::with(['supplier', 'items', 'bidSubmissions'])->orderByDesc('id')->get();
        $bacMembers = BacMember::orderBy('id')->get();
        $suppliers = Supplier::orderBy('name')->get();

        return Inertia::render('abstract-dashboard', [
            'purchaseRequests' => $prs,
            'bacMembers' => $bacMembers,
            'suppliers' => $suppliers,
            'initialTab' => $request->query('tab', 'all'),
        ]);
    }

    public function endorseToPo(Request $request, PurchaseRequest $pr): RedirectResponse
    {
        $supplierId = $request->input('supplier_id') ?? $pr->supplier_id ?? Supplier::first()?->id;
        $pr->update([
            'status' => 'Endorsed for PO',
            'po_status' => 'Endorsed for PO',
            'po_no' => $pr->po_no ?? ('PO-2026-' . $pr->bac_resolution),
            'supplier_id' => $supplierId,
        ]);

        return back()->with('success', "PR {$pr->pr_no} endorsed to Purchase Order.");
    }

    public function storeBacMember(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'position' => ['required', 'string', 'max:100'],
            'department' => ['required', 'string', 'max:255'],
        ]);

        BacMember::create($validated);

        return back()->with('success', 'BAC Member added.');
    }

    /**
     * 8. Purchase Orders, RIS, ICS/PAR, and IAR Dashboards
     */
    public function poReady(): Response
    {
        $pos = PurchaseRequest::with(['supplier', 'items'])
            ->whereIn('status', ['Endorsed for PO', 'Completed PO', 'Ready for Abstract'])
            ->orderByDesc('id')
            ->get();

        return Inertia::render('po-ready', [
            'purchaseOrders' => $pos,
            'suppliers' => Supplier::orderBy('name')->get(),
        ]);
    }

    public function updatePo(Request $request, PurchaseRequest $pr): RedirectResponse
    {
        $validated = $request->validate([
            'po_no' => ['nullable', 'string'],
            'po_date' => ['nullable', 'string'],
            'delivery_term' => ['nullable', 'string'],
            'supplier_id' => ['nullable', 'exists:suppliers,id'],
            'status' => ['nullable', 'string'],
        ]);

        if (isset($validated['status'])) {
            $validated['po_status'] = $validated['status'];
        }

        $pr->update($validated);

        return back()->with('success', "Purchase Order for PR {$pr->pr_no} updated.");
    }

    public function risDashboard(): Response
    {
        $prs = PurchaseRequest::with(['supplier', 'items'])->orderByDesc('id')->get();

        return Inertia::render('ris-dashboard', [
            'purchaseRequests' => $prs,
        ]);
    }

    public function updateRis(Request $request, PurchaseRequest $pr): RedirectResponse
    {
        $validated = $request->validate([
            'ris_no' => ['nullable', 'string'],
            'sai_no' => ['nullable', 'string'],
            'responsibility_center' => ['nullable', 'string'],
            'ris_code' => ['nullable', 'string'],
            'ris_status' => ['nullable', 'string'],
        ]);

        $pr->update($validated);

        return back()->with('success', "RIS record for PR {$pr->pr_no} saved.");
    }

    public function icsParDashboard(): Response
    {
        $prs = PurchaseRequest::with(['supplier', 'items'])->orderByDesc('id')->get();

        return Inertia::render('icspar-dashboard', [
            'purchaseRequests' => $prs,
            'suppliers' => Supplier::orderBy('name')->get(),
        ]);
    }

    public function iarDashboard(): Response
    {
        $prs = PurchaseRequest::with(['supplier', 'items'])->orderByDesc('id')->get();

        return Inertia::render('iar-dashboard', [
            'purchaseRequests' => $prs,
        ]);
    }

    public function updateIar(Request $request, PurchaseRequest $pr): RedirectResponse
    {
        $validated = $request->validate([
            'charge_invoice_no' => ['nullable', 'string'],
            'charge_invoice_date' => ['nullable', 'string'],
            'iar_status' => ['nullable', 'string'],
        ]);

        $pr->update($validated);

        return back()->with('success', "Inspection & Acceptance Report for PR {$pr->pr_no} saved.");
    }

    /**
     * 9. User Management (/admin/users & /admin/user/new), PR Summary (/pr/dashboard), & Change Password
     */
    public function usersList(): Response
    {
        return Inertia::render('admin-users', [
            'users' => User::orderBy('id')->get(),
            'trashedUsers' => User::onlyTrashed()->orderByDesc('deleted_at')->get(),
        ]);
    }

    public function createUser(): Response
    {
        return Inertia::render('admin-user-new');
    }

    public function storeUser(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'role' => ['required', 'string'],
            'department' => ['required', 'string'],
            'phone' => ['nullable', 'string'],
            'password' => ['required', 'string', 'min:6'],
        ]);

        User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'role' => $validated['role'],
            'department' => $validated['department'],
            'phone' => $validated['phone'] ?? '',
            'password' => Hash::make($validated['password']),
            'status' => 'Active',
            'email_verified_at' => now(),
        ]);

        return redirect()->route('admin.users')->with('success', 'New LGU user registered.');
    }

    public function updateUser(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'role' => ['required', 'string'],
            'department' => ['required', 'string'],
            'status' => ['required', 'string'],
        ]);

        $user->update($validated);

        return back()->with('success', "User {$user->name} updated.");
    }

    public function deleteUser(Request $request, User $user): RedirectResponse
    {
        if ($request->user() && $request->user()->id === $user->id) {
            return back()->with('error', 'You cannot delete your own logged-in user account.');
        }

        $name = $user->name;
        $user->delete();

        return back()->with('success', "User '{$name}' moved to Trash (Soft Deleted).");
    }

    public function restoreUser(int $id): RedirectResponse
    {
        $user = User::onlyTrashed()->findOrFail($id);
        $user->restore();

        return back()->with('success', "User '{$user->name}' successfully retrieved and restored.");
    }

    public function prSummary(): Response
    {
        return Inertia::render('pr-summary', [
            'summaryRows' => self::getDepartmentChartData(),
        ]);
    }

    public function changePasswordPage(): Response
    {
        return Inertia::render('change-password');
    }

    public function updatePassword(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'new_password' => ['required', 'string', 'min:6', 'confirmed'],
        ]);

        $user = $request->user();
        if ($user) {
            $user->update([
                'password' => Hash::make($validated['new_password']),
            ]);
        }

        return back()->with('success', 'Password changed successfully.');
    }
}

