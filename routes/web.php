<?php

use App\Http\Controllers\BacPreScreenerController;
use App\Http\Controllers\PortalAuthController;
use App\Http\Controllers\ProcurementController;
use Illuminate\Support\Facades\Route;

// Landing Page
Route::inertia('/', 'welcome')->name('home');

// Dedicated Sign In / Sign Up Portal (Bidder & LGU Personnel)
Route::get('/portal-auth', [PortalAuthController::class, 'showPortal'])->name('portal.auth');
Route::post('/portal-auth/login', [PortalAuthController::class, 'login'])->name('portal.login');
Route::post('/portal-auth/register-bidder', [PortalAuthController::class, 'registerBidder'])->name('portal.register-bidder');
Route::post('/portal-auth/quick-switch', [PortalAuthController::class, 'quickSwitch'])->name('portal.quick-switch');
Route::post('/portal-auth/logout', [PortalAuthController::class, 'logout'])->name('portal.logout');

// Core Digos City LGU Procurement & BAC Pre-Screener Routes
Route::get('/dashboard', [ProcurementController::class, 'dashboard'])->name('dashboard');

// Purchase Requests
Route::get('/pr/create', [ProcurementController::class, 'createPr'])->name('pr.create');
Route::post('/pr/store', [ProcurementController::class, 'storePr'])->name('pr.store');
Route::get('/pr/list', [ProcurementController::class, 'listPr'])->name('pr.list');
Route::delete('/pr/{pr}', [ProcurementController::class, 'destroyPr'])->name('pr.destroy');
Route::post('/pr/{id}/restore', [ProcurementController::class, 'restorePr'])->name('pr.restore');
Route::post('/pr/restore-all', [ProcurementController::class, 'restoreAllPr'])->name('pr.restore-all');
Route::post('/pr/{pr}/approve', [ProcurementController::class, 'approvePr'])->name('pr.approve');
Route::get('/pr/dashboard', [ProcurementController::class, 'prSummary'])->name('pr.summary');

// Common Items
Route::get('/pr/common-items', [ProcurementController::class, 'commonItems'])->name('pr.common-items');
Route::post('/pr/common-items', [ProcurementController::class, 'storeCommonItem'])->name('pr.common-items.store');
Route::put('/pr/common-items/{item}', [ProcurementController::class, 'updateCommonItem'])->name('pr.common-items.update');
Route::post('/pr/common-items/bulk-delete', [ProcurementController::class, 'deleteCommonItems'])->name('pr.common-items.bulk-delete');
Route::post('/pr/common-items/restore', [ProcurementController::class, 'restoreCommonItems'])->name('pr.common-items.restore');

// RFQ Dashboard
Route::get('/rfq', [ProcurementController::class, 'rfqDashboard'])->name('rfq.dashboard');
Route::put('/rfq/{pr}', [ProcurementController::class, 'updateRfq'])->name('rfq.update');

// NEW MODULE: BAC Pre-Screener (ML Bid Eligibility & Clause Verification)
Route::get('/bac-pre-screener', [BacPreScreenerController::class, 'index'])->name('pre-screener.index');
Route::post('/bac-pre-screener/submit', [BacPreScreenerController::class, 'storeSubmission'])->name('pre-screener.submit');
Route::delete('/bac-pre-screener/submissions/{submission}', [BacPreScreenerController::class, 'deleteSubmission'])->name('pre-screener.delete');
Route::post('/bac-pre-screener/submissions/{id}/restore', [BacPreScreenerController::class, 'restoreSubmission'])->name('pre-screener.restore');
Route::put('/bac-pre-screener/submissions/{submission}/status', [BacPreScreenerController::class, 'updateStatus'])->name('pre-screener.update-status');
Route::put('/bac-pre-screener/ml-settings', [BacPreScreenerController::class, 'updateMlSettings'])->name('pre-screener.ml-settings');

// Suppliers & Bidder Submissions
Route::get('/suppliers/list', [ProcurementController::class, 'suppliersList'])->name('suppliers.list');
Route::post('/suppliers', [ProcurementController::class, 'storeSupplier'])->name('suppliers.store');
Route::put('/suppliers/{supplier}', [ProcurementController::class, 'updateSupplier'])->name('suppliers.update');
Route::delete('/suppliers/{supplier}', [ProcurementController::class, 'deleteSupplier'])->name('suppliers.delete');
Route::post('/suppliers/{id}/restore', [ProcurementController::class, 'restoreSupplier'])->name('suppliers.restore');
Route::get('/suppliers/bidder-submissions', [BacPreScreenerController::class, 'bidderSubmissions'])->name('suppliers.bidder-submissions');

// Abstract of Quotation
Route::get('/abstract/dashboard', [ProcurementController::class, 'abstractDashboard'])->name('abstract.dashboard');
Route::post('/abstract/{pr}/endorse', [ProcurementController::class, 'endorseToPo'])->name('abstract.endorse');
Route::post('/abstract/bac-members', [ProcurementController::class, 'storeBacMember'])->name('abstract.bac-members.store');

// Purchase Orders, RIS, ICS/PAR, IAR
Route::get('/po/ready', [ProcurementController::class, 'poReady'])->name('po.ready');
Route::put('/po/{pr}', [ProcurementController::class, 'updatePo'])->name('po.update');
Route::get('/ris/dashboard', [ProcurementController::class, 'risDashboard'])->name('ris.dashboard');
Route::put('/ris/{pr}', [ProcurementController::class, 'updateRis'])->name('ris.update');
Route::get('/icspar/dashboard', [ProcurementController::class, 'icsParDashboard'])->name('icspar.dashboard');
Route::get('/iar/dashboard', [ProcurementController::class, 'iarDashboard'])->name('iar.dashboard');
Route::put('/iar/{pr}', [ProcurementController::class, 'updateIar'])->name('iar.update');

// User Management & Change Password
Route::get('/admin/users', [ProcurementController::class, 'usersList'])->name('admin.users');
Route::get('/admin/user/new', [ProcurementController::class, 'createUser'])->name('admin.user.new');
Route::post('/admin/users', [ProcurementController::class, 'storeUser'])->name('admin.users.store');
Route::put('/admin/users/{user}', [ProcurementController::class, 'updateUser'])->name('admin.users.update');
Route::delete('/admin/users/{user}', [ProcurementController::class, 'deleteUser'])->name('admin.users.delete');
Route::post('/admin/users/{id}/restore', [ProcurementController::class, 'restoreUser'])->name('admin.users.restore');
Route::get('/change-password', [ProcurementController::class, 'changePasswordPage'])->name('password.change');
Route::post('/change-password', [ProcurementController::class, 'updatePassword'])->name('password.change.update');

require __DIR__.'/settings.php';
