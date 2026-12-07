<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MlSetting extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'confidence_threshold' => 'float',
            'strict_clause_check' => 'boolean',
            'require_valid_dates' => 'boolean',
        ];
    }
}

