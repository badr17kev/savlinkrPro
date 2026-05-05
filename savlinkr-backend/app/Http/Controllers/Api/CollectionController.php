<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCollectionRequest;
use App\Http\Resources\CollectionResource;
use App\Http\Resources\VideoResource;
use App\Models\Collection;
use Illuminate\Http\Request;

class CollectionController extends Controller
{
    public function index(Request $request)
    {
        $collections = $request->user()
            ->collections()
            ->withCount('videos')
            ->latest()
            ->get();

        return CollectionResource::collection($collections);
    }

    public function store(StoreCollectionRequest $request)
    {
        $collection = $request->user()->collections()->create($request->validated());
        return new CollectionResource($collection->loadCount('videos'));
    }

    public function show(Request $request, Collection $collection)
    {
        $this->authorize('view', $collection);
        return new CollectionResource($collection->loadCount('videos'));
    }

    public function update(StoreCollectionRequest $request, Collection $collection)
    {
        $this->authorize('update', $collection);
        $collection->update($request->validated());
        return new CollectionResource($collection->loadCount('videos'));
    }

    public function destroy(Request $request, Collection $collection)
    {
        $this->authorize('delete', $collection);
        // Detach videos from collection before deleting (set collection_id to null)
        $collection->videos()->update(['collection_id' => null]);
        $collection->delete();
        return response()->json(['message' => 'Collection deleted successfully']);
    }

    public function videos(Request $request, Collection $collection)
    {
        $this->authorize('view', $collection);
        $videos = $collection->videos()->latest()->get();
        return VideoResource::collection($videos);
    }
}
