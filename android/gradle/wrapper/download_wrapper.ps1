$url = "https://raw.githubusercontent.com/facebook/react-native/v0.73.0/template/android/gradle/wrapper/gradle-wrapper.jar"
$output = "$PSScriptRoot\gradle-wrapper.jar"
Write-Host "Downloading gradle-wrapper.jar from $url..."
try {
    Invoke-WebRequest -Uri $url -OutFile $output -ErrorAction Stop
    if (Test-Path $output) {
        Write-Host "Download successful: $output"
    } else {
        Write-Error "Download failed: File not found after download."
        exit 1
    }
} catch {
    Write-Error "Download failed: $_"
    exit 1
}
