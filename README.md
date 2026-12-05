# My Notes

A fast, offline-first notes app for Android, built with React Native and Expo. Write notes, attach photos, dictate with your voice, set reminders, and lock private notes behind your fingerprint.

[![Download APK](https://img.shields.io/badge/Download-APK-green?style=for-the-badge&logo=android)](https://expo.dev/accounts/gayathrisuresh-apps/projects/my-notes/builds/6ae9a72d-8b24-42e0-b08a-948b1a097c95)

> **Android only.** iPhone users can use the web version (see [Web version](#web-version)).

---

## Features

| Feature | Details |
|---|---|
| Notes | Add, edit, and delete notes, with notes saved on your device |
| Search | Live search across titles and content |
| Pin | Keep important notes at the top |
| Color labels | Six colors to organise notes |
| Dark mode | Follows your phone's theme automatically |
| Reminders | Get a notification at a time you choose (1 hour, this evening, tomorrow, or a custom date and time) |
| Private notes | Lock a note behind fingerprint, face, or your phone PIN or pattern |
| Photos | Attach photos from the gallery or the camera |
| Voice notes | Speak instead of typing, in English or Tamil (depends on your phone's speech service) |

---

## Download and install the APK

1. Open the [APK build page](https://expo.dev/accounts/gayathrisuresh-apps/projects/my-notes/builds/6ae9a72d-8b24-42e0-b08a-948b1a097c95) on your Android phone.
2. Tap **Install** or **Download** to get the file ending in `.apk`.
3. Open the downloaded file on your Android phone.
4. If Android says it can't install apps from this source, tap **Settings** and allow installs from your browser or file manager. Then go back and tap **Install**.
5. If **Play Protect** shows a warning, tap **More details**, then **Install anyway**. This warning appears because the app is not from the Play Store.
6. Open **My Notes**.

Updating: install a newer APK over the old one. Your notes are kept.

---

## Screenshots

Add your screenshots to a `screenshots/` folder in the repository, then show them here:

```md
HOME SCREEN (screenshots/home_screen.png)
EDITOR SCREEN (screenshots/editor_screen1.png),(screenshots/editor_screen2.png),(screenshots/editor_screen3.png)
SEARCH/FILTER (screenshots/search_filter.png)
VOICE TO TEXT (screenshots/voice_to_text.png)
```

---

## Tech stack

- [React Native](https://reactnative.dev/) with [Expo](https://expo.dev/) (SDK 58)
- [React Navigation](https://reactnavigation.org/) (native stack)
- `@react-native-async-storage/async-storage` for on-device storage
- `expo-notifications` for reminders
- `expo-local-authentication` for the fingerprint lock
- `expo-image-picker` and `expo-file-system` for photos
- `expo-speech-recognition` for voice notes
- [EAS Build](https://docs.expo.dev/build/introduction/) for the APK

---

## Project structure

```
notes-app/
├── assets/                 icon, splash, favicon
├── components/
│   └── NoteCard.js         one note in the list
├── context/
│   └── NotesContext.js     notes state, storage, add / edit / delete
├── hooks/
│   └── useVoiceInput.js    speech-to-text
├── screens/
│   ├── HomeScreen.js       list, search, add button
│   └── EditorScreen.js     write, photos, voice, reminder, lock, pin
├── utils/
│   ├── notifications.js    schedule and cancel reminders
│   ├── biometrics.js       fingerprint / PIN check
│   └── images.js           pick, save, and delete photos
├── App.js                  navigation and providers
├── theme.js                light and dark colors
├── app.json                app name, icon, permissions, plugins
└── eas.json                build profiles
```

---

## Run it locally

**Requirements:** [Node.js](https://nodejs.org/) (LTS) and a code editor.

```bash
git clone https://github.com/YOUR_GITHUB_USERNAME/notes-app.git
cd notes-app
npm install
npx expo start --web
```

This opens the app in your browser. In Chrome, press `F12` and turn on the device toolbar to see a phone-sized view.

**What works in the browser:** notes, search, pin, colors, dark mode, photos (for testing only), and voice input in desktop Chrome.

**What needs a real Android phone (the built APK):** reminders, the fingerprint lock, and the camera.

> Voice input uses a native module that is not included in Expo Go, so test it in Chrome or in the built APK.

On Windows PowerShell, if scripts are blocked, run once:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

---

## Build the APK yourself

1. Create a free account at [expo.dev](https://expo.dev/) and log in:

   ```bash
   npx eas-cli login
   ```

2. Link the project (first time only):

   ```bash
   npx eas-cli init
   ```

3. Build an installable APK using the `preview` profile in `eas.json`:

   ```bash
   npx eas-cli build --platform android --profile preview
   ```

   If you are not using Git locally, set this first in PowerShell so EAS skips the Git check:

   ```powershell
   $env:EAS_NO_VCS=1
   ```

4. When the build finishes, download the APK from the build page.

The free EAS plan has a limited number of builds per month, so test in the browser before building.

---

## Publish a release with the APK

Expo's build links expire after a while, so keep your own copy of each APK on GitHub:

1. Go to the repository, then **Releases**, then **Create a new release**.
2. Tag: `v1.1.0`. Title: `My Notes v1.1.0`.
3. Drag the `.apk` file into the **Attach binaries** box.
4. Click **Publish release**.

The Expo build link at the top of this README can expire after a while. If it stops working, download the APK from the [latest release](https://github.com/YOUR_GITHUB_USERNAME/notes-app/releases/latest) instead.

---

## Web version

Export the app as a website and host it for free (for example on Netlify):

```bash
npx expo export --platform web
```

Then upload the generated `dist` folder at [app.netlify.com/drop](https://app.netlify.com/drop). On iPhone, open the link in Safari and choose **Share, then Add to Home Screen**.

---

## Privacy and limits

- All notes, photos, and settings are stored **on your device only**. Nothing is uploaded.
- Private notes are protected by an access lock (fingerprint, face, or PIN). The text is not encrypted on the device.
- Reminders may arrive a few minutes late on phones with aggressive battery saving.
- Voice recognition uses your phone's own speech service, so accuracy and language support depend on the device.

---


---

## License

See the [LICENSE](LICENSE) file.

---

Built by gayathri suresh with React Native and Expo.
