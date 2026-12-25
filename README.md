# CommunityLink

CommunityLink is a native Android community-kitchen organizer built with Expo, React Native, TypeScript, Expo Router, and AsyncStorage. All app records are stored locally on the device; there is no server or account sync.

## Features

- Home dashboard with today's registrations, meal estimate, attendance, quick actions, and upcoming meal events.
- Breakfast, lunch, and dinner registrations with native date selection, input validation, duplicate prevention, editing, and deletion.
- Attendance records by date and meal, including registered-versus-attended totals and a mark-all-present action.
- Transparent meal estimate using 65% current registrations and 35% recent recorded attendance (up to seven earlier meal dates); without history, the current registration count is used.
- Ingredient calculator with configurable per-person amounts for rice, vegetables, dal, oil, salt, and other basics.
- Editable organizer profile and a guarded option to clear registrations, events, and attendance.
- Demonstration records are added on first launch and remain editable. Profile and ingredient settings are retained when clearing meal records.

## Project structure

```text
app/
  _layout.tsx                 Root navigation and storage loading
  registration.tsx            Create/edit a meal registration
  (tabs)/
    _layout.tsx                 Five-tab native navigation
    index.tsx                   Home dashboard
    registrations.tsx           Registration management
    attendance.tsx              Attendance management
    kitchen.tsx                 Meal estimation and ingredients
    profile.tsx                 Organizer profile and local-data settings
components/
  CommunityStore.tsx           AsyncStorage provider and data operations
  communityTypes.ts            Shared TypeScript data models
  communityLogic.ts            Date, estimation, attendance, and demo-data helpers
  communityUi.tsx              Shared native UI and styling
eas.json                       Internal Android APK build profile
```

## Install and run

Use Node.js and npm, then from the project folder:

```powershell
npm.cmd install
npm.cmd start
```

Press `a` in the Expo terminal to launch an Android emulator, or scan the development QR code with a compatible Expo Go app. For an Android development build, run:

```powershell
npm.cmd run android
```

Check TypeScript and Expo dependency alignment:

```powershell
npm.cmd run lint
npm.cmd run typecheck
npx.cmd expo install --check
```

## Create an installable Android APK

Install and sign in to EAS CLI, then configure the Android project if prompted:

```powershell
npm.cmd install --global eas-cli
eas.cmd login
eas.cmd build:configure
eas.cmd build --platform android --profile preview
```

The `preview` profile in `eas.json` uses internal distribution and `android.buildType: "apk"`, so its output is installable APK rather than an AAB. EAS build needs an Expo account and network access. The production profile is intentionally configured separately as an app bundle.

## GitHub upload

Create an empty repository on GitHub, then in this project folder:

```powershell
git add .
git commit -m "Build CommunityLink Android app"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Replace the remote URL with your repository URL. Do not commit credentials or signing keys.
# communitylink
