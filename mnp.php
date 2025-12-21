<?php
// 1. Check if the 'm' parameter is set in the URL
if (isset($_GET['m'])) {
    // 2. Sanitize the input: Remove any characters that are not numbers
    // This prevents malicious code injection or formatting errors.
    $mobileNumber = preg_replace('/[^0-9]/', '', $_GET['m']);
} else {
    // Default fallback if no number is provided
    $mobileNumber = "";
}

// 3. Construct the Message Body
$messageBody = "PORT " . $mobileNumber;

// 4. URL Encode the body (converts spaces to %20)
// The syntax generally differs slightly, but ?body= is standard for modern smartphones
$smsLink = "sms:1900?body=" . rawurlencode($messageBody);
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MNP Redirect</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100vh;
            background-color: #f4f4f4;
            margin: 0;
            text-align: center;
        }
        .container {
            background: white;
            padding: 30px;
            border-radius: 12px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.1);
        }
        h2 { margin-top: 0; color: #333; }
        p { color: #666; margin-bottom: 25px; }
        .btn {
            display: inline-block;
            background-color: #007bff;
            color: white;
            padding: 15px 30px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: bold;
            font-size: 16px;
            transition: background 0.2s;
        }
        .btn:hover { background-color: #0056b3; }
    </style>
</head>
<body>

    <div class="container">
        <h2>Process MNP Request</h2>
        <p>Attempting to open your SMS app...</p>
        
        <a href="<?php echo $smsLink; ?>" class="btn">Click here to Send SMS</a>
    </div>

    <script>
        // 5. Automatic Redirect via JavaScript
        // We use a small timeout to ensure the DOM is ready
        setTimeout(function() {
            window.location.href = "<?php echo $smsLink; ?>";
        }, 500);
    </script>

</body>
</html>
