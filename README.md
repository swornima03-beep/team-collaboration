# team-collaboration (Douceur)
A project for our first sem finals.

## Firebase setup (do this once)
1. Firebase console -> Authentication -> Sign-in method -> turn on **Email/Password**.
2. Firebase console -> Firestore Database -> **Create database**.
3. Firestore -> **Rules** -> paste the contents of `firestore.rules` -> Publish.
4. Authentication -> Settings -> **Authorized domains** -> make sure `localhost` and your hosting domain are listed.
5. Open the site through a server (VS Code "Live Server" or `npx serve`), NOT by double-clicking the html files.
   The Firebase code uses modules, which browsers block on `file://`.
6. Sign up on the site, then in Firestore open `users` -> your user -> change `role` from `user` to `admin`.
   That user now sees the Admin link.

## How it works
- `firebase.js` - Firebase config + login, orders, activity functions
- `script.js` - login form, nav profile/logout, page protection, search
- `checkout.js` - saves orders to Firestore
- `admin.js` - admin dashboard reading users/orders/activity live from Firestore
- The cart is saved in the browser for speed and also in Firestore (`carts/{uid}`), so it follows the user to any browser.
  After changing `firestore.rules`, paste the new version into Firestore -> Rules and publish again.
