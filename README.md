# Care Your Home

The customer app for **Care Your Home**: home cleaning, inspections, parents caring,
electrical, pumping and travelling services, sold as monthly or yearly memberships.

Built with React Native 0.87 (New Architecture), TypeScript and React Navigation 7.

## Run it

```sh
npm install
cd ios && bundle install && bundle exec pod install && cd ..

npm start          # Metro
npm run ios        # iOS simulator
npm run android    # Android emulator
```

Checks:

```sh
npx tsc --noEmit
npm run lint
npm test
```

## Demo mode (mock backend)

There is no server yet. Every request goes through `src/api/*`, which simulates latency
and stores data on the device with AsyncStorage.

| What | How |
| --- | --- |
| OTP code | Always `1234` |
| Member account | Sign in with `9876543210` to get an active **Care+** plan, bookings, two addresses and notifications |
| New customer | Any other valid mobile number starts a fresh account with empty states and no membership |
| Error states | Set `failureRate` in `src/api/client.ts` (`mockConfig`) to `0.3` or `1` |
| Reset | Delete the app, or use **Settings → Delete account** |

The demo member has already used this month's Home Inspection visit, and Travelling isn't
in Care+. Booking either one shows the "upgrade or request anyway" path.

## Before release

- Replace the placeholder phone, WhatsApp and email in `src/config/contact.ts`.
- Set real plan prices and allowances in `src/data/plans.ts`.
- Swap the bodies of `src/api/*` for real HTTP calls; screens only use their signatures.
- Reverse geocoding uses OpenStreetMap Nominatim (`src/services/location.ts`), which is
  only suitable for light use. Move it to your backend or Google Geocoding before launch.
- Add links to the privacy policy and terms.
- Payment happens offline (the team calls). Add Razorpay or store billing when ready.

## Project layout

```
src/
  api/          mock backend (swap for real HTTP calls)
  components/   design-system UI kit, illustrations, booking pickers
  config/       contact details, app version
  data/         services, membership plans, demo seed data
  navigation/   root stack, tabs, nested booking flow, typed params
  screens/      onboarding, auth, home, services, booking, plans, bookings,
                notifications, profile, support
  services/     device location
  store/        auth, app data, booking draft, toast providers
  theme/        colours, typography, spacing, shadows
  utils/        formatting, validation, slots, membership coverage
```

## App icon

The icon is the Care Your Home mark (white house with an amber heart) on brand green.
Its shape lives in `src/assets/brand/logo.json`, which the in-app logo also uses. After
changing it, regenerate every icon:

```sh
npm run icons
```

This writes the iOS icon (one 1024px image plus iOS 18 dark and tinted variants; Xcode
derives the other sizes) and the Android adaptive icon (vector foreground, brand
background, Android 13 themed-icon layer, PNG fallbacks for older devices). It also
writes a 512px Play Store icon to `android/app/src/main/ic_launcher-playstore.png`.

## Design system

- **Colours** (`src/theme/colors.ts`): brand green `#2E9E4F`, amber CTA `#FFB020`,
  background `#F4FAF5` and text `#2B2B2B`. Amber buttons use dark text for contrast.
  Small green text uses a deeper green (`#1E7B3A`) so it passes WCAG AA.
- **Type**: Plus Jakarta Sans (bundled, OFL; the licence is in `src/assets/licenses`).
- **Components**: `Button` (cta / primary / secondary / outline / ghost / danger), `Card`,
  `TextField`, `Chip`, `SegmentedControl`, `RadioCard`, `StatusPill`, `Skeleton`,
  `EmptyState` / `ErrorState`, service, booking, plan and membership cards.
