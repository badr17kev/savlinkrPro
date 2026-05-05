<?php
namespace App\Http\Requests;
use Illuminate\Foundation\Http\FormRequest;

class StoreVideoRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'title'         => 'nullable|string|max:255',
            'url'           => 'required|url|max:2048',
            'platform'      => 'required|string|max:50',
            'category'      => 'required|string|max:100',
            'description'   => 'nullable|string|max:1000',
            'collection_id' => 'nullable|exists:collections,id',
        ];
    }

    protected function failedValidation(\Illuminate\Contracts\Validation\Validator $validator)
    {
        \Log::error('Validation failed for StoreVideoRequest', $validator->errors()->toArray());
        parent::failedValidation($validator);
    }
}
