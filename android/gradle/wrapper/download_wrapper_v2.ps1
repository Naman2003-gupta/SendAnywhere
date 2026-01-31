$url = "https://raw.githubusercontent.com/gradle/gradle/master/gradle/wrapper/gradle-wrapper.jar"
$output = "$PSScriptRoot\gradle-wrapper.jar"
Write-Host "Downloading gradle-wrapper.jar from $url..."
try {
    Invoke-WebRequest -Uri $url -OutFile $output -UserAgent "PowerShell" -ErrorAction Stop
    if (Test-Path $output) {
        Write-Host "Download successful: $output"
    } else {
        Write-Error "Download failed: File not found."
        exit 1
    }
} catch {
    Write-Error "Download failed: $_"
    exit 1
}
