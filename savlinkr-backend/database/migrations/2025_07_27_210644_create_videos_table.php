<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('videos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('title');
            $table->text('url');
            $table->string('platform');
            $table->string('category');
            $table->text('description')->nullable();
            $table->boolean('favorite')->default(false);
            $table->timestamps();
            
            // Add indexes for better performance
            $table->index(['user_id', 'created_at']);
            $table->index(['user_id', 'favorite']);
            $table->index(['user_id', 'platform']);
            $table->index(['user_id', 'category']);
        });
    }

    public function down()
    {
        Schema::dropIfExists('videos');
    }
};