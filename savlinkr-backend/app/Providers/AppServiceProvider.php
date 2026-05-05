<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Models\Video;
use App\Models\Collection;
use App\Policies\VideoPolicy;
use App\Policies\CollectionPolicy;
use Illuminate\Support\Facades\Gate;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::policy(Video::class, VideoPolicy::class);
        Gate::policy(Collection::class, CollectionPolicy::class);
    }
}
