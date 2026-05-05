<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Mail;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\VideoController;

// Auth routes with rate limiting
Route::middleware(['throttle:5,1'])->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    // NEW: Email verification routes (no auth required)
    Route::post('/verify-email', [AuthController::class, 'verifyEmail']);
    Route::post('/resend-verification', [AuthController::class, 'resendVerification']);
});

// Protected routes (EXACTLY THE SAME as before)
Route::middleware(['auth:sanctum'])->group(function () {
    // Auth routes
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    
    // Video routes
    Route::get('/videos', [VideoController::class, 'index']);
    Route::post('/videos/fetch-metadata', [VideoController::class, 'fetchMetadata']);
    Route::post('/videos', [VideoController::class, 'store']);
    Route::get('/videos/{video}', [VideoController::class, 'show']);
    Route::put('/videos/{video}', [VideoController::class, 'update']);
    Route::delete('/videos/{video}', [VideoController::class, 'destroy']);
    Route::patch('/videos/{video}/favorite', [VideoController::class, 'toggleFavorite']);

    // Collection routes
    Route::apiResource('collections', \App\Http\Controllers\Api\CollectionController::class);
    Route::get('/collections/{collection}/videos', [\App\Http\Controllers\Api\CollectionController::class, 'videos']);

    // Stats routes
    Route::get('/stats', [\App\Http\Controllers\Api\StatsController::class, 'index']);

    // Device routes
    Route::get('/devices', [\App\Http\Controllers\Api\DeviceController::class, 'index']);
    Route::delete('/devices/all-others', [\App\Http\Controllers\Api\DeviceController::class, 'destroyAllOthers']);
    Route::delete('/devices/{id}', [\App\Http\Controllers\Api\DeviceController::class, 'destroy']);

    // Profile updates
    Route::put('/user/profile', [AuthController::class, 'updateProfile']);
});
