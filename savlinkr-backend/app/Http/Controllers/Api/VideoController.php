<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreVideoRequest;
use App\Http\Requests\UpdateVideoRequest;
use App\Http\Resources\VideoResource;
use App\Models\Video;
use Illuminate\Http\Request;

class VideoController extends Controller
{
    public function index(Request $request)
    {
        $videos = $request->user()
            ->videos()
            ->with('collection')
            ->latest()
            ->get();

        return VideoResource::collection($videos);
    }

    public function store(StoreVideoRequest $request)
    {
        $data = $request->validated();

        // Auto-fetch thumbnail from URL meta tags
        if (empty($data['thumbnail'])) {
            $data['thumbnail'] = $this->fetchThumbnail($data['url']);
        }

        // Auto-fetch title from URL meta tags
        if (empty($data['title'])) {
            if (preg_match('/<title[^>]*>(.*?)<\/title>/si', $this->lastHtml ?? '', $m)) {
                $data['title'] = trim(strip_tags($m[1]));
            } else {
                $data['title'] = 'Untitled Video'; // Fallback
            }
        }

        if (empty($data['platform']) || $data['platform'] === 'other') {
            $data['platform'] = $this->detectPlatform($data['url']);
        }

        $video = $request->user()->videos()->create($data);
        return new VideoResource($video->load('collection'));
    }

    public function show(Request $request, Video $video)
    {
        $this->authorize('view', $video);
        return new VideoResource($video->load('collection'));
    }

    public function update(UpdateVideoRequest $request, Video $video)
    {
        $this->authorize('update', $video);
        $video->update($request->validated());
        return new VideoResource($video->load('collection'));
    }

    public function destroy(Request $request, Video $video)
    {
        $this->authorize('delete', $video);
        $video->delete();
        return response()->json(['message' => 'Video deleted successfully']);
    }

    public function fetchMetadata(Request $request)
    {
        $request->validate(['url' => 'required|url']);
        $url = $request->url;

        try {
            $context = stream_context_create([
                'http' => ['timeout' => 3, 'user_agent' => 'Mozilla/5.0']
            ]);
            $html = @file_get_contents($url, false, $context);
            
            $title = '';
            if ($html && preg_match('/<title[^>]*>(.*?)<\/title>/si', $html, $m)) {
                $title = trim(strip_tags($m[1]));
            }

            return response()->json([
                'success' => true,
                'title' => $title
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'title' => ''
            ], 200); // return 200 so frontend doesn't break, just empty title
        }
    }

    public function toggleFavorite(Request $request, Video $video)
    {
        $this->authorize('update', $video);
        $video->update(['favorite' => !$video->favorite]);
        return new VideoResource($video);
    }

    private $lastHtml = null;

    private function fetchThumbnail(string $url): ?string
    {
        try {
            $context = stream_context_create([
                'http' => [
                    'timeout' => 5, 
                    'user_agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                ]
            ]);
            $html = @file_get_contents($url, false, $context);
            if (!$html) return null;

            $this->lastHtml = $html;

            // 1. Try og:image (standard order)
            if (preg_match('/<meta[^>]+property=["\']og:image["\'][^>]+content=["\'](https?:\/\/[^"\']+)["\']/', $html, $m)) return $m[1];
            
            // 2. Try og:image (reverse order)
            if (preg_match('/<meta[^>]+content=["\'](https?:\/\/[^"\']+)["\'][^>]+property=["\']og:image["\']/', $html, $m)) return $m[1];

            // 3. Try twitter:image
            if (preg_match('/<meta[^>]+name=["\']twitter:image["\'][^>]+content=["\'](https?:\/\/[^"\']+)["\']/', $html, $m)) return $m[1];
            if (preg_match('/<meta[^>]+content=["\'](https?:\/\/[^"\']+)["\'][^>]+name=["\']twitter:image["\']/', $html, $m)) return $m[1];

            // 4. Try generic image_src
            if (preg_match('/<link[^>]+rel=["\']image_src["\'][^>]+href=["\'](https?:\/\/[^"\']+)["\']/', $html, $m)) return $m[1];

            // 5. Try thumbnail (schema.org)
            if (preg_match('/<meta[^>]+itemprop=["\']thumbnailUrl["\'][^>]+content=["\'](https?:\/\/[^"\']+)["\']/', $html, $m)) return $m[1];

            return null;
        } catch (\Exception $e) {
            return null;
        }
    }

    private function detectPlatform(string $url): string
    {
        $patterns = [
            'youtube'   => ['youtube.com', 'youtu.be'],
            'tiktok'    => ['tiktok.com'],
            'instagram' => ['instagram.com'],
            'facebook'  => ['facebook.com', 'fb.com', 'fb.watch'],
            'twitter'   => ['twitter.com', 'x.com'],
            'linkedin'  => ['linkedin.com'],
            'whatsapp'  => ['whatsapp.com', 'wa.me'],
            'google'    => ['google.com', 'docs.google.com', 'drive.google.com'],
        ];

        foreach ($patterns as $platform => $domains) {
            foreach ($domains as $domain) {
                if (str_contains($url, $domain)) return $platform;
            }
        }
        return 'other';
    }
}