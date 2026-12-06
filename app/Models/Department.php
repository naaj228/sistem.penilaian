<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Department extends Model
{
    protected $fillable = [
        'name',
        'code',
        'supervisor_id',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function supervisor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'supervisor_id');
    }

    public function employees(): HasMany
    {
        return $this->hasMany(User::class, 'department_id')
            ->where('role', User::ROLE_KARYAWAN);
    }

    public function assessments(): HasMany
    {
        return $this->hasMany(Assessment::class, 'department_id');
    }
}
