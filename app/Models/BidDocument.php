<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class BidDocument extends Model
{
    use SoftDeletes;
    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'confidence_score' => 'float',
            'clauses_verified_json' => 'array',
            'is_expired' => 'boolean',
        ];
    }

    public function submission(): BelongsTo
    {
        return $this->belongsTo(BidSubmission::class, 'bid_submission_id');
    }
}

