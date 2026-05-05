<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class DeviceController extends Controller
{
    public function index(Request $request)
    {
        $tokens = $request->user()->tokens()->orderBy('last_used_at', 'desc')->get();
        
        return response()->json([
            'success' => true,
            'data' => $tokens->map(function ($token) use ($request) {
                return [
                    'id' => $token->id,
                    'name' => $token->name,
                    'last_used_at' => $token->last_used_at,
                    'created_at' => $token->created_at,
                    'is_current' => $token->id === $request->user()->currentAccessToken()->id
                ];
            })
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $token = $request->user()->tokens()->findOrFail($id);
        
        // Don't allow revoking current token from this endpoint to avoid accidental logout
        // (Logout should be handled by the logout endpoint)
        if ($token->id === $request->user()->currentAccessToken()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot revoke current session. Please use logout instead.'
            ], 400);
        }

        $token->delete();

        return response()->json([
            'success' => true,
            'message' => 'Device access revoked'
        ]);
    }

    public function destroyAllOthers(Request $request)
    {
        $currentTokenId = $request->user()->currentAccessToken()->id;
        $request->user()->tokens()->where('id', '!=', $currentTokenId)->delete();

        return response()->json([
            'success' => true,
            'message' => 'All other devices logged out'
        ]);
    }
}
