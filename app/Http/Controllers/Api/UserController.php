<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Review;
use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $query = User::query();
        if ($request->filled('role')) {
            $query->where('role', $request->role);
        }
        if ($request->filled('search')) {
            $query->where(function ($users) use ($request) {
                $users->where('name', 'like', '%'.$request->search.'%')
                    ->orWhere('email', 'like', '%'.$request->search.'%');
            });
        }

        return response()->json($query->orderBy('name')->paginate($request->integer('per_page', 12)));
    }

    public function setBlocked(Request $request, $id)
    {
        $user = User::find($id);
        if (! $user) {
            return response()->json(['message' => 'Naudotojas nerastas'], 404);
        }
        if ($user->isAdmin()) {
            return response()->json(['message' => 'Administratoriaus paskyros blokuoti negalima'], 422);
        }

        $validated = $request->validate([
            'is_blocked' => ['required', 'boolean'],
        ]);
        $user->update(['is_blocked' => $validated['is_blocked']]);

        return response()->json($user);
    }

    public function me(Request $request)
    {
        return response()->json($request->user());
    }

    public function myReviews(Request $request)
    {
        $reviews = Review::where('user_id', $request->user()->id)
            ->with('product:id,title')
            ->latest()
            ->get();

        return response()->json($reviews);
    }

    public function updateMe(Request $request)
    {
        $isFarmer = $request->user()->isFarmer();
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'phone' => [$isFarmer ? 'required' : 'nullable', 'string', 'max:50'],
            'address' => [$isFarmer ? 'required' : 'nullable', 'string', 'max:255'],
            'district' => [$isFarmer ? 'required' : 'nullable', 'string', 'max:100'],
        ]);

        $request->user()->update($validated);

        return response()->json($request->user());
    }

    // 15. DELETE /api/v1/users/{id}
    public function destroy($id)
    {
        $user = User::find($id);
        if (! $user) {
            return response()->json(['message' => 'Naudotojas nerastas'], 404);
        }

        $currentUser = request()->user();

        if (! $currentUser->isAdmin() && $currentUser->id !== $user->id) {
            return response()->json(['message' => 'Neturite teisės ištrinti šio naudotojo'], 403);
        }

        $user->delete();

        return response()->json(['message' => 'Naudotojas sėkmingai pašalintas'], 200);
    }
}
