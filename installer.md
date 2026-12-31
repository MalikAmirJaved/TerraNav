# Android APK

Uses CMake **3.31.6** (Ninja 1.12+) on Windows via `app.config.js` so long paths under `.cxx` work.

Builds **arm64-v8a only** (typical phones). A universal APK (all ABIs) is ~80MB+; arm64-only is much smaller.

```powershell
npx expo prebuild -p android --clean; if ($?) { Remove-Item -Recurse -Force android\app\.cxx -ErrorAction SilentlyContinue; cd android; .\gradlew.bat assembleRelease -PreactNativeArchitectures=arm64-v8a }
```

Output: `android/app/build/outputs/apk/release/kakeibo-<version>.apk` (for example `kakeibo-1.1.0.apk`)

Upload that APK to the GitHub release for the current `package.json` version (run from the repo root; `gh` must be logged in):

```powershell
$version = (Get-Content -Raw package.json | ConvertFrom-Json).version; $tag = "v$version"; $apk = "android\app\build\outputs\apk\release\app-release.apk"; gh release upload $tag $apk --clobber; if ($LASTEXITCODE -ne 0) { gh release create $tag $apk --title $tag --notes "Android APK $tag" }
```

Splash (logo + name) is set via `expo-splash-screen` — rebuild the APK after splash changes.
