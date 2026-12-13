param(
  [Parameter(Mandatory)]
  [ValidatePattern('^(?:emulator-\d+|[A-Za-z0-9_-]+|(?:\d{1,3}\.){3}\d{1,3}:\d{1,5})$')]
  [string]$Serial,
  [switch]$PhysicalDevice,
  [switch]$SkipInstall,
  [switch]$UseOpenDemo,
  [switch]$All,
  [string]$Apk = (Join-Path $PSScriptRoot '../android/app/build/outputs/apk/release/app-release.apk'),
  [string]$Screenshot,
  [switch]$ExtendedOnly,
  [switch]$AdvancedOnly,
  [switch]$ChartsOnly,
  [switch]$FieldsOnly,
  [switch]$StudioOnly,
  [switch]$FormsOnly
)

$ErrorActionPreference = 'Stop'
$activity = 'com.lucarix.uinative/.MainActivity'
$isEmulator = $Serial -match '^emulator-\d+$'
if (!$isEmulator -and !$PhysicalDevice) {
  throw 'Use -PhysicalDevice to opt in to interactive testing on a phone.'
}
$inPicker = $false
if ($UseOpenDemo -and !$SkipInstall) { throw 'Use -SkipInstall with -UseOpenDemo.' }
if ($All -and $Screenshot) { throw 'Use -Screenshot with a single workflow.' }
if (@($All, $StudioOnly, $FieldsOnly, $FormsOnly, $ChartsOnly, $ExtendedOnly, $AdvancedOnly).Where({ $_.IsPresent }).Count -gt 1) {
  throw 'Choose either -All or a single workflow.'
}

function Assert-TestWindow {
  # Retry read-only queries after a transient wireless error. Never replay input.
  for ($attempt = 0; $attempt -lt 3; $attempt++) {
    $focus = (& adb -s $Serial shell 'dumpsys window | grep mCurrentFocus' 2>$null) -join ' '
    if ($LASTEXITCODE -eq 0 -and $focus -and $focus -notmatch 'mCurrentFocus=null') { break }
    Start-Sleep -Milliseconds 400
  }
  if ($LASTEXITCODE -ne 0 -or !$focus) { throw 'Could not confirm the focused Android window.' }
  if ($focus -match '\bu\d+ com\.lucarix\.uinative/') { return }
  if ($inPicker -and $focus -match '\bu\d+ com\.(?:google\.android|android)\.documentsui/') { return }
  throw 'The test app lost focus. Return to the demo and rerun the test.'
}

function Invoke-Adb([string[]]$Arguments) {
  if (!$isEmulator -and $Arguments[0] -eq 'shell' -and $Arguments[1] -in @('input', 'screencap')) {
    Assert-TestWindow
  }
  $output = & adb -s $Serial @Arguments
  if ($LASTEXITCODE -ne 0) { throw "ADB command failed: $($Arguments -join ' ')" }
  return $output
}

function Read-Nodes {
  # Stream the hierarchy without leaving a file on the device.
  for ($attempt = 0; $attempt -lt 3; $attempt++) {
    if (!$isEmulator) { Assert-TestWindow }
    $result = (& adb -s $Serial exec-out uiautomator dump /dev/tty 2>$null) -join ''
    if ($LASTEXITCODE -eq 0 -and $result.Contains('</hierarchy>')) { break }
    Start-Sleep -Milliseconds 400
  }
  if ($LASTEXITCODE -ne 0) { throw 'The Android hierarchy could not be read.' }
  $xml = [regex]::Match($result, '<hierarchy\b.*?</hierarchy>')
  if (!$xml.Success) { return @() }
  [xml]$tree = $xml.Value
  $nodes = $tree.SelectNodes('//node[@package="com.lucarix.uinative"]')
  if ($inPicker -and !$nodes.Count) {
    return @($tree.SelectNodes('//node[@package="com.google.android.documentsui" or @package="com.android.documentsui"]'))
  }
  return @($nodes)
}

function Find-Label($Nodes, [string]$Label) {
  if (!$Nodes) { return $null }
  $matchingNodes = @($Nodes | Where-Object {
    $description = $_.GetAttribute('content-desc')
    $_.GetAttribute('text') -eq $Label -or $description -eq $Label -or $description.StartsWith("$Label, ")
  })
  # A tappable caption can share the control's accessible name.
  $inputField = $matchingNodes | Where-Object { $_.GetAttribute('class') -eq 'android.widget.EditText' } | Select-Object -First 1
  if ($inputField) { return $inputField }
  $control = $matchingNodes | Where-Object { $_.GetAttribute('clickable') -eq 'true' } | Select-Object -First 1
  if ($control) { return $control }
  return $matchingNodes | Select-Object -First 1
}

function Wait-Label([string]$Label, [bool]$RequireEnabled = $false, [int]$TimeoutSeconds = 30) {
  $deadline = [DateTime]::UtcNow.AddSeconds($TimeoutSeconds)
  do {
    $node = Find-Label (Read-Nodes) $Label
    if ($node -and (!$RequireEnabled -or $node.GetAttribute('enabled') -eq 'true')) { return $node }
    Start-Sleep -Milliseconds 300
  } while ([DateTime]::UtcNow -lt $deadline)
  throw "The UI did not display '$Label'."
}

function Get-NodeBounds($Node) {
  if ($Node.GetAttribute('bounds') -notmatch '\[(\d+),(\d+)\]\[(\d+),(\d+)\]') {
    throw 'The requested control has no tappable bounds.'
  }
  return [pscustomobject]@{
    Left = [int]$Matches[1]
    Top = [int]$Matches[2]
    Right = [int]$Matches[3]
    Bottom = [int]$Matches[4]
  }
}

function Tap-Node($Node) {
  $bounds = Get-NodeBounds $Node
  $x = ($bounds.Left + $bounds.Right) -shr 1
  $y = ($bounds.Top + $bounds.Bottom) -shr 1
  if ($bounds.Right -le $bounds.Left -or $bounds.Bottom -le $bounds.Top -or $y -ge $navigationTop) {
    throw 'Refusing to tap a clipped control or the Android navigation bar.'
  }
  Invoke-Adb @('shell', 'input', 'tap', "$x", "$y") | Out-Null
}

function Swipe-Row($Node, [bool]$Rtl = $false) {
  $bounds = Get-NodeBounds $Node
  $width = $bounds.Right - $bounds.Left
  $left = $bounds.Left + [int]($width * 0.12)
  $right = $bounds.Right - [int]($width * 0.12)
  $y = ($bounds.Top + $bounds.Bottom) -shr 1
  $from = if ($Rtl) { $left } else { $right }
  $to = if ($Rtl) { $right } else { $left }
  Invoke-Adb @('shell', 'input', 'swipe', "$from", "$y", "$to", "$y", '410') | Out-Null
}

function Scroll-To([string]$Label, [bool]$Reverse = $false, [bool]$KeyboardVisible = $false) {
  $size = (Invoke-Adb @('shell', 'wm', 'size')) -join [Environment]::NewLine
  $dimensions = [regex]::Matches($size, '(\d+)x(\d+)')
  if ($dimensions.Count -eq 0) { throw 'The Android display size could not be read.' }
  $last = $dimensions[$dimensions.Count - 1]
  $x = [int]([int]$last.Groups[1].Value / 2)
  $top = [int]([int]$last.Groups[2].Value * 0.28)
  $fraction = if ($KeyboardVisible) { 0.52 } else { 0.78 }
  $bottom = [int]([int]$last.Groups[2].Value * $fraction)
  $from = if ($Reverse) { $top } else { $bottom }
  $to = if ($Reverse) { $bottom } else { $top }
  for ($attempt = 0; $attempt -lt 6; $attempt++) {
    $match = Find-Label (Read-Nodes) $Label
    if ($match) {
      $bounds = Get-NodeBounds $match
      if ($bounds.Bottom -gt $bounds.Top -and $bounds.Right -gt $bounds.Left -and
          (($bounds.Top + $bounds.Bottom) -shr 1) -lt $navigationTop) { return $match }
    }
    Invoke-Adb @('shell', 'input', 'swipe', "$x", "$from", "$x", "$to", '380') | Out-Null
  }
  throw "Could not scroll to '$Label'."
}

function Dismiss-Keyboard {
  $imeState = (Invoke-Adb @('shell', 'dumpsys', 'input_method')) -join "`n"
  if ($imeState -match 'mInputShown=true') {
    Invoke-Adb @('shell', 'input', 'keyevent', '4') | Out-Null
  }
}

function Test-ComponentStudio {
  Tap-Node (Scroll-To 'Try Component Studio' $true)
  Wait-Label 'Project name' | Out-Null
  Tap-Node (Scroll-To 'Continue')
  Wait-Label 'Check these fields' | Out-Null
  Tap-Node (Scroll-To 'Teams')
  Tap-Node (Wait-Label 'Design')
  Tap-Node (Wait-Label 'Next')
  Tap-Node (Wait-Label 'Support')
  Tap-Node (Wait-Label 'Done')
  Wait-Label 'Remove Support' | Out-Null
  Tap-Node (Wait-Label 'Remove Design')
  Tap-Node (Scroll-To 'Continue')
  Tap-Node (Wait-Label 'Send SMS updates')
  Wait-Label 'Mobile number' | Out-Null
  Tap-Node (Wait-Label 'Send SMS updates')
  Tap-Node (Wait-Label 'Work email')
  Invoke-Adb @('shell','input','text','studio@example.test') | Out-Null
  Dismiss-Keyboard
  Tap-Node (Scroll-To 'Preview project')
  Wait-Label 'Preview complete' | Out-Null
  'Studio validated two steps, a conditional phone and paginated team selections.'
  Tap-Node (Scroll-To 'Fields' $true)
  Tap-Node (Wait-Label 'Verification code')
  Invoke-Adb @('shell','input','text','012345') | Out-Null
  Dismiss-Keyboard
  if ((Wait-Label 'Verification code').GetAttribute('text') -ne '012345') { throw 'OTP digits were changed.' }
  Tap-Node (Scroll-To 'Show Demo password')
  Tap-Node (Wait-Label 'Hide Demo password')
  Scroll-To 'End date' | Out-Null
  Tap-Node (Scroll-To 'Theme' $true)
  Tap-Node (Wait-Label 'Color preset')
  Tap-Node (Wait-Label 'gold')
  Tap-Node (Wait-Label 'Dark preview')
  Tap-Node (Scroll-To 'Icons' $true)
  Tap-Node (Wait-Label 'Search icons')
  Invoke-Adb @('shell','input','text','calendar') | Out-Null
  Dismiss-Keyboard
  Tap-Node (Scroll-To 'Choose Calendar')
  Wait-Label 'Calendar' | Out-Null
  'Studio verified OTP, password reveal, dates, theme and icon search.'
  Tap-Node (Scroll-To 'Leave studio' $true)
  Wait-Label 'Delivery preferences' | Out-Null
}

function Test-Fields {
  Tap-Node (Scroll-To 'Report recipient')
  Invoke-Adb @('shell', 'input', 'keyevent', 'KEYCODE_MOVE_END') | Out-Null
  Invoke-Adb @('shell', 'input', 'text', '@') | Out-Null
  Invoke-Adb @('shell', 'input', 'keyevent', 'KEYCODE_TAB') | Out-Null
  Dismiss-Keyboard
  Scroll-To 'Use name@company.com.' $true | Out-Null
  'Android email error appeared after blur.'
  Tap-Node (Scroll-To 'Report recipient' $true)
  Invoke-Adb @('shell', 'input', 'keyevent', 'KEYCODE_MOVE_END', 'KEYCODE_DEL') | Out-Null
  Dismiss-Keyboard
  $email = Scroll-To 'Report recipient' $true
  if ($email.GetAttribute('text') -ne 'reports@example.test' -or (Find-Label (Read-Nodes) 'Use name@company.com.')) {
    throw 'The email correction did not clear the error.'
  }
  # UI Automator also emits non-actionable layout groups for the visible caption.
  $namedControls = @((Read-Nodes) | Where-Object {
    $_.GetAttribute('content-desc') -like 'Report recipient*' -and (
      $_.GetAttribute('focusable') -eq 'true' -or
      $_.GetAttribute('clickable') -eq 'true' -or
      $_.GetAttribute('class') -eq 'android.widget.Button'
    )
  })
  if ($namedControls.Count -ne 1 -or $namedControls[0].GetAttribute('class') -ne 'android.widget.EditText' -or
      $namedControls[0].GetAttribute('focusable') -ne 'true') {
    throw 'Expected one focusable email input without an extra label button.'
  }
  'Android corrected the email, cleared the error and exposed one focusable input.'
  Tap-Node (Scroll-To 'Timezone')
  Tap-Node (Wait-Label 'Next')
  Wait-Label 'Asia/Tokyo' | Out-Null
  'Android displayed the second page of time zones.'
  Tap-Node (Wait-Label 'Search timezone')
  Invoke-Adb @('shell', 'input', 'text', 'London') | Out-Null
  Tap-Node (Wait-Label 'Europe/London')
  Wait-Label 'Timezone, Europe/London' | Out-Null
  'Android filtered and selected the time zone with the keyboard open.'
  Tap-Node (Wait-Label 'Timezone, Europe/London')
  Tap-Node (Wait-Label 'Clear selection')
  Wait-Label 'Timezone, Choose an option' | Out-Null
  Tap-Node (Wait-Label 'Timezone, Choose an option')
  Tap-Node (Wait-Label 'Asia/Kolkata')
  Wait-Label 'Timezone, Asia/Kolkata' | Out-Null
  'Android cleared the selection and restored the original time zone.'
}

function Test-ExtendedControls {
  Tap-Node (Wait-Label 'Try extended controls')
  Wait-Label 'Extended controls' | Out-Null
  Scroll-To 'Matching reports' | Out-Null
  $summary = Read-Nodes
  $firstMetric = $summary | Where-Object { $_.GetAttribute('text') -eq 'Matching reports' } | Select-Object -First 1
  $secondMetric = $summary | Where-Object { $_.GetAttribute('text') -eq 'Reports per page' } | Select-Object -First 1
  if (!$firstMetric -or !$secondMetric) { throw 'The responsive grid did not display both metrics.' }
  $firstBounds = [regex]::Match($firstMetric.GetAttribute('bounds'), '^\[(\d+),(\d+)\]')
  $secondBounds = [regex]::Match($secondMetric.GetAttribute('bounds'), '^\[(\d+),(\d+)\]')
  if (!$firstBounds.Success -or !$secondBounds.Success -or
    $firstBounds.Groups[1].Value -eq $secondBounds.Groups[1].Value -or
    $firstBounds.Groups[2].Value -ne $secondBounds.Groups[2].Value) { throw 'Expected the report metrics to render in adjacent columns.' }
  'Android responsive grid columns passed.'
  Tap-Node (Scroll-To 'Page 2')
  Scroll-To 'Report, Archive summary' $true | Out-Null
  Tap-Node (Scroll-To 'Search reports' $true)
  Invoke-Adb @('shell', 'input', 'text', 'changes') | Out-Null
  Dismiss-Keyboard
  Scroll-To 'Report, Schedule changes' | Out-Null
  Tap-Node (Scroll-To 'Clear search' $true)
  Dismiss-Keyboard
  'Android table, pagination and search passed.'

  Scroll-To 'Reports per page' $true | Out-Null
  $slider = Read-Nodes | Where-Object { $_.GetAttribute('class') -eq 'android.widget.SeekBar' } | Select-Object -First 1
  if (!$slider) { throw 'The native slider was not visible in the accessibility tree.' }
  if ($slider.GetAttribute('bounds') -notmatch '\[(\d+),(\d+)\]\[(\d+),(\d+)\]') { throw 'The slider has no gesture bounds.' }
  $start = [int]$Matches[1] + [int](([int]$Matches[3] - [int]$Matches[1]) * 0.25)
  $finish = [int]$Matches[3] - 5
  $middle = ([int]$Matches[2] + [int]$Matches[4]) -shr 1
  Invoke-Adb @('shell', 'input', 'swipe', "$start", "$middle", "$finish", "$middle", '450') | Out-Null
  Scroll-To '6 reports per page' $true | Out-Null
  Tap-Node (Scroll-To 'Report actions')
  Tap-Node (Wait-Label 'Show weekly reports')
  Scroll-To 'Report, Inbox summary' | Out-Null
  Tap-Node (Scroll-To 'Delivery summary' $true)
  Wait-Label 'Delivery summary details' | Out-Null
  Invoke-Adb @('shell', 'input', 'keyevent', '4') | Out-Null
  Wait-Label 'Delivery summary' | Out-Null
  'Android slider, dropdown action and drawer Back dismissal passed.'

  Tap-Node (Scroll-To 'Schedule' $true)
  Wait-Label 'Delivery schedule' | Out-Null
  Tap-Node (Scroll-To 'Date help')
  Scroll-To 'Use the calendar to pick a delivery date.' | Out-Null
  Tap-Node (Scroll-To 'Schedule details' $true)
  Wait-Label 'The next delivery is scheduled for 2026-11-28.' | Out-Null
  Tap-Node (Wait-Label 'Close details')
  Tap-Node (Scroll-To 'Delivery date' $true)
  Tap-Node (Wait-Label 'Sunday, November 29, 2026')
  Wait-Label 'Delivery date, Nov 29, 2026' | Out-Null
  Tap-Node (Scroll-To 'Next month')
  Scroll-To 'December 2026' $true | Out-Null
  'Android navigation, tooltip, popover, date picker and calendar month changes passed.'

  Tap-Node (Scroll-To 'Step 3, Attachments, pending' $true)
  Wait-Label 'Report attachments' | Out-Null
  $fixtureName = "lucarix-extended-$([Guid]::NewGuid().ToString('N').Substring(0, 8)).txt"
  $deviceFile = "/sdcard/Download/$fixtureName"
  $localFile = New-TemporaryFile
  try {
    Set-Content -LiteralPath $localFile.FullName -Value 'Lucarix document picker validation'
    Invoke-Adb @('shell', 'mkdir', '-p', '/sdcard/Download') | Out-Null
    Invoke-Adb @('push', $localFile.FullName, $deviceFile) | Out-Null
    $inPicker = $true
    Tap-Node (Scroll-To 'Attach text files')
    Start-Sleep -Milliseconds 1200
    $nodes = Read-Nodes
    $file = Find-Label $nodes $fixtureName
    if (!$file) {
      Tap-Node (Wait-Label 'Show roots')
      Tap-Node (Scroll-To 'Downloads')
    }
    Tap-Node (Scroll-To $fixtureName)
    Start-Sleep -Milliseconds 1200
    $confirm = Find-Label (Read-Nodes) 'Open'
    if ($confirm) { Tap-Node $confirm }
    $inPicker = $false
    Wait-Label $fixtureName | Out-Null
    Tap-Node (Scroll-To 'Review attachments')
    Wait-Label 'Attachment review' | Out-Null
    Wait-Label $fixtureName | Out-Null
    Tap-Node (Wait-Label 'Done reviewing')
    Tap-Node (Scroll-To 'Clear files' $true)
    Wait-Label 'No attachments selected.' | Out-Null
    'Android system document picker, bottom sheet and file clearing passed.'
  } finally {
    Invoke-Adb @('shell', 'rm', '-f', $deviceFile) | Out-Null
    Remove-Item -LiteralPath $localFile.FullName -Force
  }
}

function Test-AdvancedControls {
  Tap-Node (Wait-Label 'Try advanced controls')
  $title = Wait-Label 'Report inbox'
  $windowInsets = (Invoke-Adb @('shell', 'dumpsys', 'window', 'displays')) -join "`n"
  $statusBar = [regex]::Match($windowInsets, '(?:mType|type)=statusBars (?:mFrame|frame)=\[0,0\]\[\d+,(\d+)\]')
  if (!$statusBar.Success) { throw 'Could not determine the real status bar inset.' }
  $statusBarBottom = [int]$statusBar.Groups[1].Value
  if ((Get-NodeBounds $title).Top -lt $statusBarBottom) { throw 'The app bar overlaps the top system inset.' }
  if (Find-Label (Read-Nodes) 'Light theme') { Tap-Node (Wait-Label 'Light theme') }
  Tap-Node (Wait-Label 'Dark theme')
  Tap-Node (Wait-Label 'Light theme')

  $anchor = Get-NodeBounds (Wait-Label 'Active reports')
  $x = ($anchor.Left + $anchor.Right) -shr 1
  $fromY = ($anchor.Top + $anchor.Bottom) -shr 1
  $toY = $fromY + 560
  Invoke-Adb @('shell', 'input', 'swipe', "$x", "$fromY", "$x", "$toY", '420') | Out-Null
  Wait-Label 'Inbox refreshed 1 time' | Out-Null
  Scroll-To 'Latest sync report, Updated in this session' | Out-Null
  'Android safe area, app bar and native pull-to-refresh passed.'

  Tap-Node (Scroll-To 'Open inbox actions' $true)
  Wait-Label 'Inbox actions' | Out-Null
  $restore = Wait-Label 'Restore archived reports'
  if ($restore.GetAttribute('enabled') -ne 'false') { throw 'Archive restore should be disabled with an empty archive.' }
  $cancel = Wait-Label 'Cancel'
  if ((Get-NodeBounds $cancel).Bottom -gt $navigationTop) {
    throw 'The action sheet Cancel button overlaps the navigation bar.'
  }
  Tap-Node $cancel
  Tap-Node (Wait-Label 'Open inbox actions')
  Wait-Label 'Inbox actions' | Out-Null
  Invoke-Adb @('shell', 'input', 'keyevent', '4') | Out-Null
  Wait-Label 'Open inbox actions' | Out-Null
  Tap-Node (Scroll-To 'Delivery summary, Ready for review')
  Wait-Label 'Opened Delivery summary.' | Out-Null

  Swipe-Row (Scroll-To 'Delivery summary, Ready for review')
  Tap-Node (Wait-Label 'Archive, Delivery summary' $true)
  Wait-Label 'Archived Delivery summary.' | Out-Null
  Tap-Node (Scroll-To 'Open inbox actions' $true)
  Tap-Node (Wait-Label 'Show archived reports')
  Wait-Label 'Archived reports' | Out-Null
  Tap-Node (Scroll-To 'Actions, Delivery summary')
  Tap-Node (Wait-Label 'Restore, Delivery summary' $true)
  Wait-Label 'Restored Delivery summary.' | Out-Null
  'Android action sheet, list rows, left-to-right swipe and button fallback passed.'

  Tap-Node (Scroll-To 'Open inbox actions' $true)
  Tap-Node (Wait-Label 'Show active reports')
  Wait-Label 'Active reports' | Out-Null
  Tap-Node (Scroll-To 'Use RTL layout' $true)
  Wait-Label 'Use LTR layout' | Out-Null
  Swipe-Row (Scroll-To 'Access review, Two requests pending') $true
  Tap-Node (Wait-Label 'Archive, Access review' $true)
  Wait-Label 'Archived Access review.' | Out-Null
  Tap-Node (Scroll-To 'Use LTR layout' $true)
  'Android right-to-left swipe passed.'

  Scroll-To 'Save inbox note' | Out-Null
  Tap-Node (Scroll-To 'Inbox note' $true)
  Invoke-Adb @('shell', 'input', 'text', 'Review%scomplete') | Out-Null
  $imeState = (Invoke-Adb @('shell', 'dumpsys', 'input_method')) -join "`n"
  if ($imeState -notmatch 'mInputShown=true') { throw 'The software keyboard did not open for the inbox note.' }
  Tap-Node (Scroll-To 'Save inbox note' $false $true)
  Scroll-To 'Saved note: Review complete' | Out-Null
  $back = Wait-Label 'Back'
  if ($Screenshot) {
    Invoke-Adb @('shell', 'screencap', '-p', '/sdcard/lucarix-advanced-smoke.png') | Out-Null
    Invoke-Adb @('pull', '/sdcard/lucarix-advanced-smoke.png', $Screenshot) | Out-Null
  }
  Tap-Node $back
  Wait-Label 'Delivery preferences' | Out-Null
  'Android keyboard-aware note entry, save and navigation passed.'
}

function Test-Charts {
  Tap-Node (Wait-Label 'Try the charts')
  Wait-Label 'Chart playground' | Out-Null
  Wait-Label '7 daily periods' | Out-Null
  Wait-Label 'Report volume line chart' | Out-Null
  Scroll-To 'Report activity area chart' | Out-Null
  Scroll-To 'Report trend sparkline' | Out-Null
  'Android line, area and sparkline charts passed.'

  Tap-Node (Scroll-To '4 weeks' $true)
  Wait-Label '4 weekly periods' | Out-Null
  $darkTheme = Find-Label (Read-Nodes) 'Dark theme'
  if ($darkTheme) { Tap-Node $darkTheme }
  Wait-Label 'Light theme' | Out-Null
  Tap-Node (Wait-Label 'Use RTL charts')
  Wait-Label 'Use LTR charts' | Out-Null
  Tap-Node (Scroll-To 'Breakdown' $true)
  Wait-Label 'Period comparison bar chart' | Out-Null
  Scroll-To 'Report sources pie chart' | Out-Null
  Scroll-To 'Reports by source donut chart' | Out-Null
  'Android grouped bar, pie and donut charts passed in dark RTL layout.'
  if ($Screenshot) {
    Invoke-Adb @('shell', 'screencap', '-p', '/sdcard/lucarix-charts-smoke.png') | Out-Null
    Invoke-Adb @('pull', '/sdcard/lucarix-charts-smoke.png', $Screenshot) | Out-Null
  }

  Tap-Node (Scroll-To 'Show chart data')
  Scroll-To 'Report activity data' | Out-Null
  Scroll-To 'Week 4' | Out-Null
  Scroll-To '104 reports · 43 exports' | Out-Null
  Tap-Node (Wait-Label 'Back')
  Wait-Label 'Delivery preferences' | Out-Null
  'Android chart range changes, data alternative and navigation passed.'
}

function Test-Forms {
  Tap-Node (Wait-Label 'Try the forms')
  Wait-Label 'Forms playground' | Out-Null
  Tap-Node (Scroll-To 'Save report form')
  Wait-Label 'Enter a valid delivery email.' | Out-Null
  Wait-Label 'Confirm the delivery email.' | Out-Null
  $email = Wait-Label 'Delivery email'
  if ($email.GetAttribute('focused') -ne 'true') { throw 'The first invalid field did not receive focus.' }
  Invoke-Adb @('shell', 'input', 'text', 'blocked@example.test') | Out-Null
  Tap-Node (Wait-Label 'Confirm email')
  Invoke-Adb @('shell', 'input', 'text', 'blocked@example.tes') | Out-Null
  Tap-Node (Wait-Label 'Delivery email')
  Wait-Label 'The email addresses must match.' | Out-Null
  Tap-Node (Wait-Label 'Confirm email')
  Invoke-Adb @('shell', 'input', 'keyevent', '123') | Out-Null
  Invoke-Adb @('shell', 'input', 'text', 't') | Out-Null
  Dismiss-Keyboard
  'Android required field focus and cross-field validation passed.'

  Tap-Node (Scroll-To 'Send a weekly summary')
  if ((Wait-Label 'Send a weekly summary').GetAttribute('checked') -ne 'true') {
    throw 'The weekly summary switch did not turn on.'
  }
  Tap-Node (Scroll-To 'Add recipient')
  Tap-Node (Scroll-To 'Add recipient')
  Tap-Node (Scroll-To 'Save report form')
  $first = Scroll-To 'Recipient 1 email' $true $true
  if ($first.GetAttribute('focused') -ne 'true') { throw 'The first invalid recipient did not receive focus.' }
  Invoke-Adb @('shell', 'input', 'text', 'team@example.test') | Out-Null
  Dismiss-Keyboard
  Tap-Node (Scroll-To 'Remove recipient 2')
  'Android toggle and repeatable recipient validation passed.'

  Tap-Node (Scroll-To 'Save report form')
  Wait-Label 'This address cannot receive reports.' | Out-Null
  foreach ($label in @('Delivery email', 'Confirm email')) {
    Tap-Node (Wait-Label $label)
    $keys = @('shell', 'input', 'keyevent', '123') + (@('67') * 'blocked@example.test'.Length)
    Invoke-Adb $keys | Out-Null
    Invoke-Adb @('shell', 'input', 'text', 'reports@example.test') | Out-Null
  }
  Dismiss-Keyboard
  Tap-Node (Scroll-To 'Save report form')
  Scroll-To 'Saved with 1 additional recipient.' | Out-Null
  if ($Screenshot) {
    Invoke-Adb @('shell', 'screencap', '-p', '/sdcard/lucarix-forms-smoke.png') | Out-Null
    Invoke-Adb @('pull', '/sdcard/lucarix-forms-smoke.png', $Screenshot) | Out-Null
  }
  Tap-Node (Scroll-To 'Reset form' $true)
  Scroll-To 'No changes yet' | Out-Null
  $email = Scroll-To 'Delivery email' $true
  if ($email.GetAttribute('text') -ne '') { throw 'Reset did not clear the delivery email.' }
  if ((Scroll-To 'Send a weekly summary').GetAttribute('checked') -ne 'false') {
    throw 'Reset did not turn off the weekly summary switch.'
  }
  if (Find-Label (Read-Nodes) 'Recipient 1 email') { throw 'Reset did not clear additional recipients.' }
  Tap-Node (Wait-Label 'Back')
  Wait-Label 'Delivery preferences' | Out-Null
  'Android save error, retry, reset and navigation passed.'
}

try {
  if (!$SkipInstall) {
    $resolvedApk = (Resolve-Path -LiteralPath $Apk).ProviderPath
    $userId = (Invoke-Adb @('shell', 'am', 'get-current-user')).Trim()
    if ($userId -notmatch '^\d+$') { throw 'Could not identify the active Android user.' }
    Invoke-Adb @('install', '--user', $userId, '-r', $resolvedApk)
  }
  if (!$UseOpenDemo) {
    Invoke-Adb @('shell', 'am', 'force-stop', '--user', 'current', 'com.lucarix.uinative') | Out-Null
    Invoke-Adb @('shell', 'am', 'start', '-W', '-n', $activity) | Out-Null
  }
  Wait-Label 'Delivery preferences' -TimeoutSeconds 90 | Out-Null
  $navigationTop = [int]::MaxValue
  $displays = (Invoke-Adb @('shell', 'dumpsys', 'window', 'displays')) -join ' '
  $nav = [regex]::Match($displays, '(?:mType|type)=navigationBars (?:mFrame|frame)=\[0,(\d+)\]\[\d+,\d+\]')
  if ($nav.Success -and [int]$nav.Groups[1].Value -gt 0) {
    $navigationTop = [int]$nav.Groups[1].Value
  }
  if ($All) {
    'Checking forms.'
    Test-Forms
    'Checking charts.'
    Test-Charts
    'Checking inbox controls.'
    Test-AdvancedControls
    'Checking preferences.'
  }
  if ($StudioOnly) {
    Test-ComponentStudio
    return
  }
  if ($FieldsOnly) {
    Test-Fields
    return
  }
  if ($FormsOnly) {
    Test-Forms
    return
  }
  if ($ChartsOnly) {
    Test-Charts
    return
  }
  if ($AdvancedOnly) {
    Test-AdvancedControls
    return
  }
  if ($ExtendedOnly) {
    Test-ExtendedControls
    if ($Screenshot) {
      Invoke-Adb @('shell', 'screencap', '-p', '/sdcard/lucarix-extended-smoke.png') | Out-Null
      Invoke-Adb @('pull', '/sdcard/lucarix-extended-smoke.png', $Screenshot) | Out-Null
    }
    return
  }
  $toggle = Find-Label (Read-Nodes) 'Use dark theme'
  if ($toggle) {
    Tap-Node $toggle
    Wait-Label 'Use light theme' | Out-Null
  } else {
    Tap-Node (Wait-Label 'Use light theme')
    Wait-Label 'Use dark theme' | Out-Null
  }
  'Android theme switch passed.'

  Wait-Label 'Forward direction, left to right' | Out-Null
  Tap-Node (Wait-Label 'Right-to-left icon preview')
  Wait-Label 'Forward direction, right to left' | Out-Null
  'Android icon accessibility and direction control passed.'

  Tap-Node (Scroll-To 'Delivery notes')
  Invoke-Adb @('shell', 'input', 'text', 'Weekly%ssummary') | Out-Null
  Invoke-Adb @('shell', 'input', 'keyevent', '4') | Out-Null
  Scroll-To 'Draft preview: Weekly summary' | Out-Null
  'Android debounced delivery note preview passed.'

  Tap-Node (Scroll-To 'Timezone' $true)
  Tap-Node (Wait-Label 'Europe/London')
  Wait-Label 'Timezone, Europe/London' | Out-Null
  Tap-Node (Scroll-To 'Review settings')
  Wait-Label 'Review delivery settings' | Out-Null
  Invoke-Adb @('shell', 'input', 'keyevent', '4') | Out-Null
  Wait-Label 'Review settings' | Out-Null
  'Android selection and hardware Back dismissal passed.'

  Tap-Node (Scroll-To 'Reset preferences')
  Scroll-To 'Timezone, Asia/Kolkata' $true | Out-Null
  Scroll-To 'Draft preview: no note entered.' | Out-Null
  'Android reset icon button restored the default time zone.'

  Tap-Node (Scroll-To 'Save preferences')
  Wait-Label 'Preferences saved' | Out-Null
  Tap-Node (Scroll-To 'History' $true)
  Wait-Label 'Preferences updated' | Out-Null
  'Android save, toast, and history interaction passed.'

  if ($All) {
    'Checking extended controls.'
    Scroll-To 'Try extended controls' $true | Out-Null
    Test-ExtendedControls
    'All five Android workflows passed.'
    return
  }

  if ($Screenshot) {
    Invoke-Adb @('shell', 'screencap', '-p', '/sdcard/lucarix-foundation-smoke.png') | Out-Null
    Invoke-Adb @('pull', '/sdcard/lucarix-foundation-smoke.png', $Screenshot) | Out-Null
  }
} catch {
  if ($isEmulator) { & adb -s $Serial logcat -d -t 250 'ReactNativeJS:E' 'AndroidRuntime:E' '*:S' }
  throw
}
