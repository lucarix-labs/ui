# Native playground

The private React Native CLI app uses the Lucarix foundation package. Delivery preferences exercises theme switching, text entry, selections, tabs, an accordion, a dialog and a toast.

Choose **Try extended controls** to open the reports, scheduling, and attachments playground. The attachment example opens the device’s document picker.

Choose **Try advanced controls** to open the report inbox. It demonstrates device insets, swipe actions with a button alternative, an action sheet, pull-to-refresh, and note entry with the software keyboard open.

Choose **Try the charts** to compare reports and exports, switch date ranges, mirror Cartesian charts in RTL, and view the chart values.

Choose **Try the forms** to validate report delivery settings, add recipients, and retry a local save after a field error.

Use Node.js 24, npm 11 and the React Native 0.88 development environment. From the repository root:

    npm install
    npm run build
    npm run start -w @lucarix/native-demo

In a second terminal with an Android emulator running:

    npm run android -w @lucarix/native-demo -- --no-packager

For a standalone release APK, configure the signing values shown in `apps/native-demo/.env.example` in a local `apps/native-demo/.env` file or process environment variables. The store file path is relative to `apps/native-demo/android/app`. Then run the following from apps/native-demo/android:

    .\gradlew.bat :app:assembleRelease -PreactNativeArchitectures=x86_64

Release builds require the configured release key; they do not use the debug key. To exercise the APK, run this from the root:

    .\apps\native-demo\scripts\smoke-android.ps1 -Serial emulator-5554

Run the extended workflow with:

    .\apps\native-demo\scripts\smoke-android.ps1 -Serial emulator-5554 -ExtendedOnly

Use the advanced mode to run the inbox workflow.

    .\apps\native-demo\scripts\smoke-android.ps1 -Serial emulator-5554 -AdvancedOnly

Use charts mode to check both chart groups and the data alternative.

    .\apps\native-demo\scripts\smoke-android.ps1 -Serial emulator-5554 -ChartsOnly

Use forms mode to check validation, focus, repeatable recipients, save and reset.

    .\apps\native-demo\scripts\smoke-android.ps1 -Serial emulator-5554 -FormsOnly

### Component Studio

Choose **Try Component Studio** in Delivery preferences. The Form tab demonstrates a conditional two-step flow. Fields previews codes, passwords, international phones, amounts and date ranges. Theme changes density, radius, preset and light or dark mode. Icons lets you search and change stroke, size and color. Use `-StudioOnly` with the smoke script for the dedicated device test.

### Physical Android testing

Use the exact serial from `adb devices` for a USB or wireless connection. Keep the phone unlocked and available for taps and keyboard input. The tests install the demo for the active profile, restart it and use simulated report data. The extended test puts a temporary text file in Downloads, selects only that fixture with the system document picker and removes it afterward.

From `apps/native-demo/android`, build for the phone's CPU. An ARM64 phone needs the following version of the release command.

    .\gradlew.bat :app:assembleRelease -PreactNativeArchitectures=arm64-v8a

Run the tests from the repository root in PowerShell. Replace the serial before running.

    $phone = '<connected-device-serial>'
    $smoke = '.\apps\native-demo\scripts\smoke-android.ps1'
    & $smoke -Serial $phone -PhysicalDevice
    & $smoke -Serial $phone -PhysicalDevice -SkipInstall -FormsOnly
    & $smoke -Serial $phone -PhysicalDevice -SkipInstall -FieldsOnly
    & $smoke -Serial $phone -PhysicalDevice -SkipInstall -ChartsOnly
    & $smoke -Serial $phone -PhysicalDevice -SkipInstall -AdvancedOnly
    & $smoke -Serial $phone -PhysicalDevice -SkipInstall -ExtendedOnly

`-FieldsOnly` is a separate check for the new preferences fields. It enters an invalid address, checks the inline error and correction, opens the second page of time zones, searches while the keyboard is visible, selects a result, clears the field and restores the default.

Use `-SkipInstall` only when the intended APK is already installed. The phone checks stop on an unexpected foreground window. Return to the demo before retrying a failed flow. To check the five original flows in one session, run `& $smoke -Serial $phone -PhysicalDevice -SkipInstall -All`. Add `-UseOpenDemo` to start from a freshly opened preferences screen without restarting the app.

For a debug run without release credentials, build with `.\gradlew.bat :app:assembleDebug -PreactNativeArchitectures=arm64-v8a` from the Android directory. From the repository root start Metro with `npm run start -w @lucarix/native-demo -- --host 127.0.0.1`. Use a second PowerShell window at the root, set `$phone` and `$smoke` as above and run the following in place of the first test command.

    adb -s $phone reverse --no-rebind tcp:8081 tcp:8081
    & $smoke -Serial $phone -PhysicalDevice -Apk '.\apps\native-demo\android\app\build\outputs\apk\debug\app-debug.apk'

Run the remaining flows with `-SkipInstall`. If you created the port mapping, remove it afterward with `adb -s $phone reverse --remove tcp:8081` and stop Metro. A debug run does not validate release signing or standalone startup.

### iOS

Start iOS on macOS with Xcode and the template's CocoaPods dependencies installed, then run `npm run ios -w @lucarix/native-demo`.
