# Manager workspace setup

The manager interface is implemented in the app, but it is not safe to enable manager writes until the server function and Firebase rules have been deployed.

## 1. Install dependencies

From the repository root:

```bash
npm install
cd functions
npm install
npm run build
cd ..
npm run build
```

## 2. Set a manager PIN secret

Use a new 6–12 digit PIN. Do not put it in the frontend `.env`, Firestore, source control, or chat.

```bash
npx firebase-tools login
npx firebase-tools use favorable-scope-slj64
npx firebase-tools functions:secrets:set MANAGER_PIN
```

When prompted, enter a new 6–12 digit numeric PIN directly into the terminal. It is used only for the first manager login, then the function migrates it to a salted server-side hash in a server-only Firestore document. The value is stored in Google Secret Manager and is not committed to this repository. After signing in, you can rotate the PIN from Hotel settings.

## 3. Confirm Firebase prerequisites

- Firebase Authentication must be enabled for the existing project.
- Cloud Functions deployment requires the project to be on the Blaze billing plan.
- Firebase Storage must be enabled and the configured bucket must exist.
- The deployer needs permission to deploy Cloud Functions, Firestore Rules, Storage Rules, and manage Secret Manager secrets.

## 4. Deploy the backend and security rules

From the repository root:

```bash
npx firebase-tools deploy --only functions,firestore,storage
```

The Firestore rules target the existing named database configured in `firebase.json`. They keep public menu reads and guest waiter-call creation, while reserving menu writes, waiter-call reads/updates, and hotel settings for users with the server-issued `manager` custom claim.

**Important:** deploying these rules replaces the rules currently configured for this database. Review `firestore.rules` before deployment. The old `hotelConfig/active_settings.managerPin` field is no longer used; the manager settings page removes that legacy field when hotel settings are next saved. The PIN hash is stored separately in the server-only `managerAuth/credentials` document, which client SDKs cannot read.

## 5. Run and verify the frontend

```bash
npm run dev
```

Open the public menu and use the small **Staff** link in the footer next to “Thoughtfully simple dining”. Sign in with the PIN set in step 2.

## Manager features

- Dashboard: menu counts and live pending/completed waiter request counts.
- Menu items: create, edit, search, filter, toggle availability/popular, delete, and upload images to Firebase Storage.
- Categories: create, edit, reorder, delete, and preserve dishes when a category is deleted.
- Waiter requests: live queue, pending/completed filters, and mark completed.
- Hotel settings: hotel name, currency, tax, and service fee.

The footer link is intentionally low prominence, but it is not a security control. The manager routes and all protected Firestore/Storage operations are gated by Firebase authentication claims and security rules.
