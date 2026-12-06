<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    public const ROLE_ADMIN_HRD = 'admin_hrd';
    public const ROLE_MANAGER_HRD = 'manager_hrd';
    public const ROLE_SUPERVISOR = 'supervisor';
    public const ROLE_KARYAWAN = 'karyawan';

    public const ROLE_LABELS = [
        self::ROLE_ADMIN_HRD => 'Admin HRD',
        self::ROLE_MANAGER_HRD => 'Manager HRD',
        self::ROLE_SUPERVISOR => 'Supervisor',
        self::ROLE_KARYAWAN => 'Karyawan',
    ];

    protected $fillable = [
        'name',
        'nik',
        'email',
        'password',
        'must_change_password',
        'role',
        'job_title',
        'department_id',
        'is_active',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'must_change_password' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function supervisedDepartment(): HasOne
    {
        return $this->hasOne(Department::class, 'supervisor_id');
    }

    public function assessments(): HasMany
    {
        return $this->hasMany(Assessment::class, 'employee_id');
    }

    public function givenAssessments(): HasMany
    {
        return $this->hasMany(Assessment::class, 'supervisor_id');
    }

    public function getRoleLabelAttribute(): string
    {
        return self::ROLE_LABELS[$this->role] ?? $this->role;
    }

    public function hasRole(string ...$roles): bool
    {
        return in_array($this->role, $roles, true);
    }
}
