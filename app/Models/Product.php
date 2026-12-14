<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $appends = ['image_url'];

    protected $fillable = [
        'category_id',
        'user_id',
        'title',
        'price',
        'stock_unit',
        'is_approved',
        'description',
        'image_path',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'is_approved' => 'boolean',
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    public function farmer()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function getImageUrlAttribute(): ?string
    {
        return $this->image_path ? url('/storage/'.$this->image_path) : null;
    }
}
