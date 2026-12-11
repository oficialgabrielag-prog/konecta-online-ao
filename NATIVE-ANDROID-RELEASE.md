# KONECTA Native — Android release

This repository contains the React Native / Expo client on the `expo-snack` branch.

## Build profiles

- **Preview APK**: install directly on Android devices for internal testing.
- **Production AAB**: Android App Bundle intended for Google Play submission.

## One-time EAS setup

The app must be linked to an Expo EAS project before building. Do not invent or reuse a project ID.

1. Install Node.js LTS and run `npm install`.
2. Authenticate with the Expo account that owns the KONECTA app: `npx eas-cli login`.
3. Link this app to its EAS project: `npx eas-cli init`.
   This writes the real `extra.eas.projectId` into the Expo app configuration.
4. Confirm the Android package is `ao.konecta.app` and that the Expo project is the correct KONECTA project.
5. Build a test APK: `npx eas-cli build --platform android --profile preview`.
6. Install and test the APK on physical Android devices before creating a production build.
7. When all tests pass, create the store bundle: `npx eas-cli build --platform android --profile production`.

## Push notifications

The native app requests notification permission and registers an Expo push token in the Supabase `push_devices` table. Push registration needs the real EAS project ID and valid Android push credentials. A successful build alone does not prove that push delivery works.

## Automated validation

The GitHub Actions workflow `.github/workflows/native-android-validation.yml` runs on pushes and pull requests to `expo-snack`. It installs the native package.json dependencies with npm independently of the web application's Bun lockfile (which describes the web workspace), runs Expo Doctor, and exports the Android JavaScript bundle. A passing export validates bundling only; it is not an APK, device test, or store-ready release.

## Release validation still required

- Test login, registration, session restoration, and logout.
- Test feed, comments, reactions, follows, and profile updates.
- Test image/video uploads using the configured Cloudinary unsigned upload presets.
- Test direct messages and Supabase Realtime with two separate accounts.
- Test stories and 24-hour expiry.
- Test books, chapters, communities, and KONECTA AI Edge Function.
- Test push registration and actual delivery on a physical Android device.
- Verify admin/moderation permissions using a non-admin and an admin account.
- Review Supabase RLS policies and Cloudinary upload preset restrictions before public release. The app currently uploads directly using unsigned Cloudinary presets; restrict allowed formats, file sizes, folders, and transformations in Cloudinary before production.
- Confirm privacy policy, app icon, splash assets, store listing, and Google Play data-safety declarations.

## Important integration boundary

This branch currently has no LiveKit SDK integration in the native client. Native voice/video calls are not complete just because the web application supports LiveKit. They need a dedicated native implementation and end-to-end testing.

Never put Supabase service-role keys, Cloudinary API secrets, LiveKit API secrets, or other server credentials in the mobile bundle. Only public client configuration may be embedded in the app. The Supabase anon key is intentionally a public client key, but database safety depends on correct Row Level Security policies and server-side authorization.
