<?php

use Illuminate\Support\Facades\Route;

Route::get('/sanctum/csrf-cookie', function () {
    return response()->json(['csrf_token' => csrf_token()]);
})->middleware('web');

Route::get('/', function () {
    return view('welcome');
});
