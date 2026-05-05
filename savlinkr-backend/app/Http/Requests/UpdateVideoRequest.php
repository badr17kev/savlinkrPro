<?php
namespace App\Http\Requests;
use Illuminate\Foundation\Http\FormRequest;

class UpdateVideoRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'title'         => 'sometimes|string|max:255',
            'url'           => 'sometimes|url|max:2048',
            'platform'      => 'sometimes|string|max:50',
            'category'      => 'sometimes|string|max:100',
            'description'   => 'nullable|string|max:1000',
            'collection_id' => 'nullable|exists:collections,id',
        ];
    }
}
