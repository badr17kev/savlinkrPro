<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Mail;

class EmailVerificationNotification extends Notification
{
    use Queueable;

    public function via($notifiable)
    {
        return ['mail'];
    }

    public function toMail($notifiable)
    {
        // Generate a unique token for this verification
        $token = Str::random(64);
        $expiresAt = now()->addHours(24);
        
        // Save the token to the user
        $notifiable->update([
            'email_verification_token' => $token,
            'email_verification_expires_at' => $expiresAt,
        ]);

        // Get your custom email config
        $emailConfig = config('email');
        
        // Create the verification link
        $verificationUrl = config('app.frontend_url') . '/verify-email?token=' . $token . '&email=' . urlencode($notifiable->email);

        // Use custom email configuration
        return (new MailMessage)
            ->from($emailConfig['from_email'], $emailConfig['from_name'])
            ->subject('Verify Your Email Address - SavLinkr')
            ->greeting('Welcome to SavLinkr!')
            ->line('Thank you for registering with SavLinkr!')
            ->line('Please click the button below to verify your email address.')
            ->action('Verify Email Address', $verificationUrl)
            ->line('This link will expire in 24 hours.')
            ->line('If you did not create an account, no further action is required.')
            ->salutation('Best regards, The SavLinkr Team');
    }
}