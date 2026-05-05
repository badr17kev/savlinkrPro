<?php
$pdo = new PDO('mysql:host=127.0.0.1;port=3306;dbname=savlinkr', 'root', '');
$stmt = $pdo->prepare("UPDATE users SET email_verified_at = NOW() WHERE email = 'recherchedev17@gmail.com'");
$stmt->execute();
echo "User verified successfully.\n";
