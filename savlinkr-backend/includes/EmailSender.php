<?php
class EmailSender {
    private $config;
    
    public function __construct() {
        $this->config = require_once 'config/email.php';
    }
    
    public function sendVerificationEmail($userEmail, $userName, $verificationCode) {
        $subject = "Verify Your savLinkr Account";
        $verificationLink = "http://localhost/savlinkr/verify.php?code=" . $verificationCode;
        
        $htmlBody = "
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px; }
                .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
                .header { text-align: center; color: #333; margin-bottom: 30px; }
                .logo { font-size: 28px; font-weight: bold; color: #4CAF50; }
                .content { color: #555; line-height: 1.6; }
                .button { display: inline-block; background: #4CAF50; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
                .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; color: #888; font-size: 14px; }
            </style>
        </head>
        <body>
            <div class='container'>
                <div class='header'>
                    <div class='logo'>savLinkr</div>
                    <h2>Welcome to savLinkr!</h2>
                </div>
                
                <div class='content'>
                    <p>Hi <strong>$userName</strong>,</p>
                    
                    <p>Thanks for joining savLinkr! To complete your registration and start saving your favorite links, please verify your email address.</p>
                    
                    <p style='text-align: center;'>
                        <a href='$verificationLink' class='button'>Verify My Account</a>
                    </p>
                    
                    <p>Or copy and paste this link in your browser:</p>
                    <p style='word-break: break-all; background: #f8f8f8; padding: 10px; border-radius: 5px;'>$verificationLink</p>
                    
                    <p>This verification link will expire in 24 hours for security reasons.</p>
                    
                    <p>If you didn't create an account with savLinkr, please ignore this email.</p>
                </div>
                
                <div class='footer'>
                    <p>Best regards,<br>The savLinkr Team</p>
                    <p>This is an automated email. Please do not reply to this message.</p>
                </div>
            </div>
        </body>
        </html>";
        
        return $this->sendEmail($userEmail, $subject, $htmlBody);
    }
    
    public function sendPasswordResetEmail($userEmail, $userName, $resetCode) {
        $subject = "Reset Your savLinkr Password";
        $resetLink = "http://localhost/savlinkr/reset-password.php?code=" . $resetCode;
        
        $htmlBody = "
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px; }
                .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
                .header { text-align: center; color: #333; margin-bottom: 30px; }
                .logo { font-size: 28px; font-weight: bold; color: #4CAF50; }
                .content { color: #555; line-height: 1.6; }
                .button { display: inline-block; background: #ff6b6b; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
                .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; color: #888; font-size: 14px; }
            </style>
        </head>
        <body>
            <div class='container'>
                <div class='header'>
                    <div class='logo'>savLinkr</div>
                    <h2>Password Reset Request</h2>
                </div>
                
                <div class='content'>
                    <p>Hi <strong>$userName</strong>,</p>
                    
                    <p>We received a request to reset your savLinkr password. Click the button below to create a new password:</p>
                    
                    <p style='text-align: center;'>
                        <a href='$resetLink' class='button'>Reset My Password</a>
                    </p>
                    
                    <p>Or copy and paste this link in your browser:</p>
                    <p style='word-break: break-all; background: #f8f8f8; padding: 10px; border-radius: 5px;'>$resetLink</p>
                    
                    <p>This reset link will expire in 1 hour for security reasons.</p>
                    
                    <p><strong>If you didn't request this password reset, please ignore this email.</strong> Your password will remain unchanged.</p>
                </div>
                
                <div class='footer'>
                    <p>Best regards,<br>The savLinkr Team</p>
                    <p>This is an automated email. Please do not reply to this message.</p>
                </div>
            </div>
        </body>
        </html>";
        
        return $this->sendEmail($userEmail, $subject, $htmlBody);
    }
    
    private function sendEmail($to, $subject, $htmlBody) {
        // Email headers
        $headers = array(
            'MIME-Version: 1.0',
            'Content-type: text/html; charset=UTF-8',
            'From: ' . $this->config['from_name'] . ' <' . $this->config['from_email'] . '>',
            'X-Mailer: PHP/' . phpversion()
        );
        
        // Try to send using SMTP (Gmail)
        if ($this->sendSMTP($to, $subject, $htmlBody)) {
            return true;
        }
        
        // Fallback to PHP mail() function
        return mail($to, $subject, $htmlBody, implode("\r\n", $headers));
    }
    
    private function sendSMTP($to, $subject, $htmlBody) {
        // SMTP connection
        $smtp = fsockopen($this->config['smtp_host'], $this->config['smtp_port'], $errno, $errstr, 30);
        
        if (!$smtp) {
            return false;
        }
        
        // SMTP conversation
        $response = fgets($smtp, 515);
        
        // EHLO
        fputs($smtp, "EHLO " . $_SERVER['HTTP_HOST'] . "\r\n");
        $response = fgets($smtp, 515);
        
        // STARTTLS
        fputs($smtp, "STARTTLS\r\n");
        $response = fgets($smtp, 515);
        
        // Enable crypto
        stream_socket_enable_crypto($smtp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT);
        
        // EHLO again after TLS
        fputs($smtp, "EHLO " . $_SERVER['HTTP_HOST'] . "\r\n");
        $response = fgets($smtp, 515);
        
        // AUTH LOGIN
        fputs($smtp, "AUTH LOGIN\r\n");
        $response = fgets($smtp, 515);
        
        // Username
        fputs($smtp, base64_encode($this->config['smtp_username']) . "\r\n");
        $response = fgets($smtp, 515);
        
        // Password
        fputs($smtp, base64_encode($this->config['smtp_password']) . "\r\n");
        $response = fgets($smtp, 515);
        
        // Check if authentication successful
        if (substr($response, 0, 3) != '235') {
            fclose($smtp);
            return false;
        }
        
        // MAIL FROM
        fputs($smtp, "MAIL FROM: <" . $this->config['from_email'] . ">\r\n");
        $response = fgets($smtp, 515);
        
        // RCPT TO
        fputs($smtp, "RCPT TO: <$to>\r\n");
        $response = fgets($smtp, 515);
        
        // DATA
        fputs($smtp, "DATA\r\n");
        $response = fgets($smtp, 515);
        
        // Email content
        $email_content = "From: " . $this->config['from_name'] . " <" . $this->config['from_email'] . ">\r\n";
        $email_content .= "To: $to\r\n";
        $email_content .= "Subject: $subject\r\n";
        $email_content .= "MIME-Version: 1.0\r\n";
        $email_content .= "Content-type: text/html; charset=UTF-8\r\n\r\n";
        $email_content .= $htmlBody . "\r\n.\r\n";
        
        fputs($smtp, $email_content);
        $response = fgets($smtp, 515);
        
        // QUIT
        fputs($smtp, "QUIT\r\n");
        fclose($smtp);
        
        return true;
    }
}
?>