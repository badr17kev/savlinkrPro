<?php
namespace App\Http\Resources;
use Illuminate\Http\Resources\Json\JsonResource;

class VideoResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id'            => $this->id,
            'title'         => $this->title,
            'url'           => $this->url,
            'thumbnail'     => $this->thumbnail,
            'platform'      => $this->platform,
            'category'      => $this->category,
            'description'   => $this->description,
            'favorite'      => (bool) $this->favorite,
            'collection_id' => $this->collection_id,
            'collection'    => $this->whenLoaded('collection', fn() => [
                'id'   => $this->collection->id,
                'name' => $this->collection->name,
            ]),
            'created_at'    => $this->created_at->toISOString(),
        ];
    }
}
