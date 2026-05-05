<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StatsController extends Controller
{
    public function index(Request $request)
    {
        $userId = $request->user()->id;

        $totalVideos     = DB::table('videos')->where('user_id', $userId)->count();
        $totalFavorites  = DB::table('videos')->where('user_id', $userId)->where('favorite', true)->count();
        $totalCollections = DB::table('collections')->where('user_id', $userId)->count();

        $byPlatform = DB::table('videos')
            ->where('user_id', $userId)
            ->select('platform', DB::raw('COUNT(*) as count'))
            ->groupBy('platform')
            ->orderByDesc('count')
            ->get();

        $byCategory = DB::table('videos')
            ->where('user_id', $userId)
            ->select('category', DB::raw('COUNT(*) as count'))
            ->groupBy('category')
            ->orderByDesc('count')
            ->get();

        $byMonth = DB::table('videos')
            ->where('user_id', $userId)
            ->where('created_at', '>=', now()->subMonths(6))
            ->select(
                DB::raw("DATE_FORMAT(created_at, '%Y-%m') as month"),
                DB::raw('COUNT(*) as count')
            )
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        return response()->json([
            'total_videos'      => $totalVideos,
            'total_favorites'   => $totalFavorites,
            'total_collections' => $totalCollections,
            'total_platforms'   => $byPlatform->count(),
            'by_platform'       => $byPlatform,
            'by_category'       => $byCategory,
            'by_month'          => $byMonth,
        ]);
    }
}
