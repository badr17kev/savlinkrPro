<?php
namespace App\Policies;

use App\Models\User;
use App\Models\Collection;

class CollectionPolicy
{
    public function view(User $user, Collection $collection): bool   { return $user->id === $collection->user_id; }
    public function update(User $user, Collection $collection): bool { return $user->id === $collection->user_id; }
    public function delete(User $user, Collection $collection): bool { return $user->id === $collection->user_id; }
}
