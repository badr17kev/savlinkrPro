<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class TestController extends Controller
{
    public function testRegister()
    {
        try {
            $verificationToken = Str::random(64);
            $expiresAt = now()->addHours(24);
            
            \Log::info('=== DIRECT TEST ===');
            \Log::info('Token: ' . $verificationToken);
            
            $user = User::create([
                'name' => 'Direct Test ' . time(),
                'email' => 'direct' . time() . '@test.com',
                'password' => Hash::make('password123'),
                'email_verification_token' => $verificationToken,
                'email_verification_expires_at' => $expiresAt,
            ]);
            
            \Log::info('User created with ID: ' . $user->id);
            \Log::info('Token in DB: ' . $user->email_verification_token);
            
            return response()->json([
                'success' => true,
                'user_id' => $user->id,
                'token_generated' => $verificationToken,
                'token_in_db' => $user->email_verification_token
            ]);
            
        } catch (\Exception $e) {
            \Log::error('Direct test error: ' . $e->getMessage());
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
}