# Firebase Setup Guide for jcapp

## Quick Setup Instructions

### 1. Create a Firebase Project
1. Go to [firebase.google.com](https://firebase.google.com)
2. Click **"Get Started"** or **"Go to console"**
3. Click **"Create a project"**
   - Project name: `jcapp` (or your preference)
   - Uncheck "Enable Google Analytics" (optional)
   - Click **"Create project"**

### 2. Set Up Firestore Database
1. In Firebase Console, click **"Firestore Database"** (left sidebar)
2. Click **"Create database"**
3. Start in **"Production mode"** (we'll update rules below)
4. Choose location closest to you (e.g., `us-central1`)
5. Click **"Create"**

### 3. Update Firestore Security Rules
1. In Firestore, click the **"Rules"** tab
2. Copy the repository's [firestore.rules](firestore.rules). Confirm that the owner UID matches the intended account in Authentication → Users.
3. Publish the rules in Firebase. GitHub Pages deployment does not update Firestore rules.
4. Disable end-user account creation under Authentication → Settings → User actions. Provision the owner account in the console.

### 4. Get Your Firebase Config
1. In Firebase Console, go to **Project Settings** (gear icon, top right)
2. Scroll down to **"Your apps"** section
3. Click on the web app (or create one if needed)
4. Copy the config object that looks like:
```javascript
{
  "apiKey": "...",
  "authDomain": "...",
  "projectId": "...",
  "storageBucket": "...",
  "messagingSenderId": "...",
  "appId": "..."
}
```

### 5. Update .env.local
1. Open `/Users/jeffreychen/Projects/MyPortfolio/jcapp/.env.local`
2. Replace the placeholders with your Firebase config values:

```
REACT_APP_FIREBASE_API_KEY=your_api_key_here
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id
```

### 6. Test the Setup
1. Stop npm (if running): Press `Ctrl+C`
2. Restart npm: `npm start`
3. Check browser console for any errors
4. Try editing content in the admin panel

---

## How It Works Now

- **All edits are saved to Firebase Firestore**
- **Data persists across all devices and browsers**
- **No localStorage sync needed anymore**
- **Changes appear instantly across devices**

## Troubleshooting

**Error: "Cannot read properties of undefined"**
- Make sure `.env.local` is filled with correct Firebase config
- Restart your dev server after updating `.env.local`

**Changes not saving?**
- Check browser console for Firebase errors
- Verify Firestore database is created
- Check security rules are published

**Data not loading?**
- Clear browser cache/localStorage
- Restart dev server
- Check Firebase console to see if collections were created

---

## Next Steps

Once Firebase is working:
1. Deploy to production
2. Update Firebase project restrictions for production domain
3. Consider enabling Firebase Authentication for better security

Questions? Let me know!
