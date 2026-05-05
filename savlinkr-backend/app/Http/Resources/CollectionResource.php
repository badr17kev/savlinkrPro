<?php
namespace App\Http\Resources;
use Illuminate\Http\Resources\Json\JsonResource;

class CollectionResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id'          => $this->id,
            'name'        => $this->name,
            'description' => $this->description,
            'video_count' => $this->whenCounted('videos'),
            'created_at'  => $this->created_at->toISOString(),
        ];
    }
}
