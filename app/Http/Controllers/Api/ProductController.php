<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    // 1. LIST su Filtravimu, Puslapiavimu (Pagination) ir Hypermedia nuorodomis
    public function index(Request $request)
    {
        $query = Product::with(['category', 'farmer']);

        // Filtravimas pagal kategoriją arba kainą
        if ($request->has('category_id')) {
            $query->where('category_id', $request->category_id);
        }
        if ($request->has('max_price')) {
            $query->where('price', '<=', $request->max_price);
        }
        if ($request->filled('district')) {
            $query->whereHas('farmer', fn ($farmer) => $farmer->where('district', 'like', '%'.$request->district.'%'));
        }

        $query->where('is_approved', true);

        $perPage = min(max($request->integer('per_page', 12), 1), 100);
        $products = $query->paginate($perPage);

        // Hypermedia nuorodų pridėjimas (HATEOAS)
        $products->getCollection()->transform(function ($product) {
            $product->_links = [
                'self' => url("/api/v1/products/{$product->id}"),
                'category' => url("/api/v1/categories/{$product->category_id}"),
                'reviews' => url("/api/v1/products/{$product->id}/reviews"),
            ];

            return $product;
        });

        return response()->json($products, 200);
    }

    // 2. SUJUNGTAS RESURSAS: Ūkininko panelė (Surenkama iš Vartotojo, Produktų ir Atsiliepimų)
    public function farmerDashboard($farmerId)
    {
        $farmer = User::find($farmerId);
        if (! $farmer) {
            return response()->json(['message' => 'Ūkininkas nerastas'], 404);
        }

        if (! $this->canManageUser($farmerId)) {
            return response()->json(['message' => 'Neturite teisės peržiūrėti šios panelės'], 403);
        }

        $products = Product::where('user_id', $farmerId)->with('reviews')->get();

        return response()->json([
            'farmer' => [
                'id' => $farmer->id,
                'name' => $farmer->name,
                'email' => $farmer->email,
            ],
            'total_products' => $products->count(),
            'products' => $products,
        ], 200);
    }

    public function show($id)
    {
        $product = Product::with(['category', 'reviews', 'farmer'])->find($id);
        if (! $product) {
            return response()->json(['message' => 'Produktas nerastas'], 404);
        }
        $currentUser = request()->user();
        if (! $product->is_approved && ! $currentUser?->isAdmin() && (int) $currentUser?->id !== (int) $product->user_id) {
            return response()->json(['message' => 'Produktas dar nepatvirtintas'], 404);
        }

        $product->_links = [
            'self' => url("/api/v1/products/{$product->id}"),
            'reviews' => url("/api/v1/products/{$product->id}/reviews"),
        ];

        return response()->json($product, 200);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'user_id' => 'sometimes|exists:users,id',
            'title' => 'required|string|max:255',
            'price' => 'required|numeric|min:0',
            'stock_unit' => 'required|in:kg,vnt.,l,pak.',
            'description' => 'nullable|string',
            'image' => 'required|image|mimes:jpg,jpeg,png,webp|max:5120',
        ]);

        $validated['image_path'] = $request->file('image')->store('products', 'public');
        unset($validated['image']);

        $user = $request->user();
        $validated['user_id'] = $user->isAdmin()
            ? ($validated['user_id'] ?? $user->id)
            : $user->id;

        $product = Product::create($validated);

        return response()->json([
            'message' => 'Produktas sukurtas',
            'data' => $product,
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $product = Product::find($id);
        if (! $product) {
            return response()->json(['message' => 'Produktas nerastas'], 404);
        }

        if (! $this->canManageUser($product->user_id)) {
            return response()->json(['message' => 'Neturite teisės redaguoti šio produkto'], 403);
        }

        $validated = $request->validate([
            'category_id' => 'sometimes|exists:categories,id',
            'title' => 'sometimes|string|max:255',
            'price' => 'sometimes|numeric|min:0',
            'stock_unit' => 'sometimes|in:kg,vnt.,l,pak.',
            'description' => 'nullable|string',
            'image' => 'sometimes|image|mimes:jpg,jpeg,png,webp|max:5120',
        ]);

        if ($request->hasFile('image')) {
            if ($product->image_path) {
                Storage::disk('public')->delete($product->image_path);
            }
            $validated['image_path'] = $request->file('image')->store('products', 'public');
        }
        unset($validated['image']);

        // Ūkininko pakeistas skelbimas vėl turi būti patvirtintas administratoriaus
        if (! $request->user()->isAdmin()) {
            $validated['is_approved'] = false;
        }

        $product->update($validated);

        return response()->json($product, 200);
    }

    public function destroy($id)
    {
        $product = Product::find($id);
        if (! $product) {
            return response()->json(['message' => 'Produktas nerastas'], 404);
        }

        if (! $this->canManageUser($product->user_id)) {
            return response()->json(['message' => 'Neturite teisės ištrinti šio produkto'], 403);
        }

        if ($product->image_path) {
            Storage::disk('public')->delete($product->image_path);
        }

        $product->delete();

        return response()->json(null, 204);
    }

    public function pending(Request $request)
    {
        $query = Product::with(['category', 'farmer'])
            ->where('is_approved', false)
            ->orderByDesc('created_at');

        if ($request->filled('district')) {
            $query->whereHas('farmer', fn ($farmer) => $farmer->where('district', 'like', '%'.$request->district.'%'));
        }

        return response()->json($query->paginate($request->integer('per_page', 10)));
    }

    public function setApproval(Request $request, $id)
    {
        $product = Product::find($id);
        if (! $product) {
            return response()->json(['message' => 'Produktas nerastas'], 404);
        }

        $validated = $request->validate([
            'is_approved' => 'required|boolean',
        ]);

        $product->update(['is_approved' => $validated['is_approved']]);

        return response()->json($product->load(['category', 'farmer']));
    }

    private function canManageUser(int|string $userId): bool
    {
        $user = request()->user();

        return $user?->isAdmin() || (int) $user?->id === (int) $userId;
    }
}
