const fs = require('fs');
const https = require('https');
const path = require('path');

const dest = path.join(__dirname, 'gradle-wrapper.jar');
const successFile = path.join(__dirname, 'download_success.txt');
const errorFile = path.join(__dirname, 'download_error.txt');
// Removing any existing status files
try { fs.unlinkSync(successFile); } catch (e) { }
try { fs.unlinkSync(errorFile); } catch (e) { }

const startUrl = "https://raw.githubusercontent.com/facebook/react-native/v0.73.0/template/android/gradle/wrapper/gradle-wrapper.jar";

function download(url) {
    console.log("Downloading " + url); // Best effort log
    https.get(url, { headers: { 'User-Agent': 'NodeJS-Downloader' } }, function (response) {
        if (response.statusCode === 302 || response.statusCode === 301) {
            console.log("Redirecting to " + response.headers.location);
            download(response.headers.location);
            return;
        }

        if (response.statusCode !== 200) {
            const msg = `Failed to download. Status Code: ${response.statusCode}`;
            fs.writeFileSync(errorFile, msg);
            process.exit(1);
        }

        const file = fs.createWriteStream(dest);
        response.pipe(file);
        file.on('finish', function () {
            file.close(() => {
                fs.writeFileSync(successFile, "Success");
            });
        });
    }).on('error', function (err) {
        fs.unlink(dest, () => { });
        fs.writeFileSync(errorFile, "Network Error: " + err.message);
        process.exit(1);
    });
}

download(startUrl);
