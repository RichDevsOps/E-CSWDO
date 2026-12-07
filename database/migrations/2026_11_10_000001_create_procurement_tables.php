<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('Admin')->after('email');
            $table->string('department')->default("CITY MAYOR'S OFFICE")->after('role');
            $table->string('company_name')->nullable()->after('department');
            $table->string('contact_person')->nullable()->after('company_name');
            $table->string('phone')->nullable()->after('contact_person');
            $table->string('tin_number')->nullable()->after('phone');
            $table->string('status')->default('Active')->after('tin_number');
        });

        Schema::create('suppliers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('name');
            $table->string('contact');
            $table->string('email');
            $table->string('phone');
            $table->string('tin_number');
            $table->string('address')->nullable();
            $table->string('status')->default('Active');
            $table->timestamps();
        });

        Schema::create('common_items', function (Blueprint $table) {
            $table->id();
            $table->string('description');
            $table->string('unit');
            $table->decimal('price', 12, 2)->default(0);
            $table->string('category');
            $table->timestamps();
        });

        Schema::create('purchase_requests', function (Blueprint $table) {
            $table->id();
            $table->string('pr_no')->unique();
            $table->string('department');
            $table->string('section')->nullable();
            $table->string('control_no')->nullable();
            $table->string('dated');
            $table->string('requested_by');
            $table->text('description');
            $table->text('purpose')->nullable();
            $table->decimal('total_amount', 14, 2)->default(0);
            $table->string('status')->default('Pending Approval');

            // RFQ fields
            $table->string('rfq_date_prepared')->nullable();
            $table->string('rfq_date_opening')->nullable();
            $table->string('rfq_mode')->default('Small Value Procurement');
            $table->string('bac_resolution')->nullable();
            $table->string('po_date')->nullable();
            $table->string('delivery_term')->default('7');
            $table->string('rfq_status')->default('Awaiting Quotations');

            // Supplier / PO fields
            $table->foreignId('supplier_id')->nullable()->constrained('suppliers')->nullOnDelete();
            $table->string('po_no')->nullable();
            $table->string('po_status')->default('Endorsed for PO');

            // RIS fields
            $table->string('ris_no')->nullable();
            $table->string('sai_no')->nullable();
            $table->string('responsibility_center')->nullable();
            $table->string('ris_code')->nullable();
            $table->string('ris_status')->default('Awaiting RIS Details');

            // IAR fields
            $table->string('charge_invoice_no')->nullable();
            $table->string('charge_invoice_date')->nullable();
            $table->string('iar_status')->default('Awaiting Invoice Details');

            $table->timestamps();
        });

        Schema::create('purchase_request_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('purchase_request_id')->constrained('purchase_requests')->cascadeOnDelete();
            $table->foreignId('common_item_id')->nullable()->constrained('common_items')->nullOnDelete();
            $table->string('category')->nullable();
            $table->string('item_description');
            $table->integer('qty')->default(1);
            $table->string('unit')->default('pc');
            $table->decimal('unit_cost', 12, 2)->default(0);
            $table->decimal('amount', 14, 2)->default(0);
            $table->timestamps();
        });

        Schema::create('bac_members', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('position');
            $table->string('department');
            $table->string('status')->default('Active');
            $table->timestamps();
        });

        Schema::create('ml_settings', function (Blueprint $table) {
            $table->id();
            $table->decimal('confidence_threshold', 5, 2)->default(85.00);
            $table->boolean('strict_clause_check')->default(true);
            $table->boolean('require_valid_dates')->default(true);
            $table->string('vectorizer_ngram_range')->default('(1, 2) Unigram + Bigram');
            $table->string('classifier_c_param')->default('1.0 (L2 Penalized Hinge)');
            $table->timestamps();
        });

        Schema::create('bid_submissions', function (Blueprint $table) {
            $table->id();
            $table->string('submission_code')->unique();
            $table->foreignId('purchase_request_id')->constrained('purchase_requests')->cascadeOnDelete();
            $table->foreignId('supplier_id')->nullable()->constrained('suppliers')->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('bidder_name');
            $table->string('tin_number')->nullable();
            $table->decimal('bid_amount', 14, 2)->default(0);
            $table->string('overall_status')->default('ELIGIBLE FOR BID OPENING (PASSED)');
            $table->decimal('overall_confidence', 5, 2)->default(96.50);
            $table->text('admin_remarks')->nullable();
            $table->string('reviewed_by')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('bid_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('bid_submission_id')->constrained('bid_submissions')->cascadeOnDelete();
            $table->string('original_filename');
            $table->string('expected_doc_type')->nullable();
            $table->string('predicted_class');
            $table->decimal('confidence_score', 5, 2)->default(0);
            $table->longText('extracted_text')->nullable();
            $table->json('clauses_verified_json')->nullable();
            $table->string('validity_date')->nullable();
            $table->boolean('is_expired')->default(false);
            $table->string('status')->default('Verified');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bid_documents');
        Schema::dropIfExists('bid_submissions');
        Schema::dropIfExists('ml_settings');
        Schema::dropIfExists('bac_members');
        Schema::dropIfExists('purchase_request_items');
        Schema::dropIfExists('purchase_requests');
        Schema::dropIfExists('common_items');
        Schema::dropIfExists('suppliers');

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'department', 'company_name', 'contact_person', 'phone', 'tin_number', 'status']);
        });
    }
};

