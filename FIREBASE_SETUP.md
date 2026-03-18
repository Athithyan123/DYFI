# Firebase Setup Instructions for DYFI Blood Donor Network

## Important: Firestore Security Rules

Your Firebase project is configured, but you need to set up proper security rules in Firestore to allow data to be saved and retrieved.

### Step 1: Access Firestore Rules
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project "dyfi-35e93"
3. Go to **Firestore Database** > **Rules** tab

### Step 2: Add These Security Rules

Replace the existing rules with:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow anyone to read and write to the donors collection
    match /donors/{document=**} {
      allow read, write: if true;
    }
  }
}
```

**⚠️ IMPORTANT:** The above rules allow public access for development/testing. 
For production, use proper authentication:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Only allow authenticated users to read and write
    match /donors/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Step 3: Publish the Rules
Click **Publish** to save and apply the rules.

---

## Troubleshooting

### If data is not saving:
1. **Open Browser Console** (F12 or Right-click > Inspect > Console)
2. **Check for errors** - Look for any red error messages
3. **Verify Firebase is initialized** - You should see these logs:
   - ✓ Firebase initialized successfully
   - ✓ Firestore database connected

### Common Issues:

**Issue:** "Permission denied" error
- **Solution:** Check your Firestore rules above. They might be too restrictive.

**Issue:** "Failed to get document because the client is offline"
- **Solution:** Check your internet connection and refresh the page.

**Issue:** Firebase shows as not connected
- **Solution:** 
  1. Refresh the page
  2. Clear browser cache (Ctrl+Shift+Delete)
  3. Check that the API key is correct in firebase-config.js

### Enable Firestore API (if not already enabled):
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project "dyfi-35e93"
3. Go to **APIs & Services** > **Library**
4. Search for "Cloud Firestore API"
5. Click **Enable**

---

## How to Test

1. **Open registration page** at `register.html`
2. **Open Developer Console** (F12)
3. **Fill out the form** with test data
4. **Submit the form**
5. **Check Console** for these messages:
   - ✓ Donor saved successfully with ID: [ID]
   - Success message shows on page
6. **Check Firestore** (Firebase Console > Firestore > Collection "donors")
   - You should see a new document with your test data

---

## After Setup is Complete

- Donors can register on the website
- Data is automatically saved to Firestore
- Admin can view, filter, toggle status, and delete donors
- All changes sync in real-time

**Your Firebase database is now ready to store donor information!**
