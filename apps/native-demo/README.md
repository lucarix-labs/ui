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

Use the emulator serial shown by adb devices. Start iOS on macOS with Xcode and the template's CocoaPods dependencies installed, then run npm run ios -w @lucarix/native-demo.
