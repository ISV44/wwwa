# WWWA web app (iPhones and computers)

This folder is WWWA as a web page. It uses the same Firebase database as the Android app,
so reports, groups and ads are shared between Android, iPhone and computer users.

## 1. Connect it to Firebase (once)

1. Go to console.firebase.google.com and open the "Weer App" project.
2. Click the gear (Project settings) and scroll to "Your apps".
3. Click "Add app" and choose the Web icon `</>`.
4. Nickname: `WWWA web`. Do NOT tick Firebase Hosting. Click "Register app".
5. You see a block called `firebaseConfig`. Open `firebase-config.js` in this folder with Notepad
   and copy the values for `apiKey`, `messagingSenderId` and `appId` over the `PLAK-HIER` text. Save.

## 2. Put it online for free (GitHub Pages)

1. On github.com, click "+" > "New repository". Name: `wwwa`. Choose **Public**. Click "Create repository".
2. Click "uploading an existing file". Drag in everything inside this `web` folder
   (index.html, firebase-config.js, manifest.webmanifest, icon.png and the whole `aardbol` folder).
   Click "Commit changes".
3. In the repository, go to Settings > Pages. Under "Branch", choose `main` and `/ (root)`, then Save.
4. After a minute or two the app is live at: `https://isv44.github.io/wwwa/`

## 3. Allow that address to sign in (once)

Firebase console > Authentication > Settings > Authorized domains > "Add domain" > `isv44.github.io`.

## 4. On an iPhone

Open `https://isv44.github.io/wwwa/` in Safari, tap the Share button, then "Add to Home Screen".
WWWA then opens like a normal app.

## What the web version can do (first version)

- Send weather reports with location, temperature and conditions
- See reports from the last 24 hours, for everyone or for your group
- Create a group, join with a 6-letter code, share the code
- Play voice notes sent from Android phones
- Report (flag) bad reports, rude-word filter
- Local business ads for your country
- The full 3D globe (wind, clouds, fog, earthquakes, volcanoes, cyclones, explanations)
- Afrikaans and English

Not yet on the web: recording voice notes, pop-up notifications, videos, and the other languages.
