# TallyRoam

Shared journeys. Fair expenses.

**Made by kartikeyavv** · [Open TallyRoam](https://tripsplit-f4128.web.app/)

![Illustrated Goa sunset with a sailboat and palms](public/coast.svg)

TallyRoam helps friends answer two questions at the end of a trip. How much did each person spend, and who still owes whom?

Open the sample Goa trip to try it without signing in. For a shared trip, sign in with Google or email, create a group, and send friends the invitation link.

## A split where everyone pays a different amount

Asha pays ₹900 for a cab shared with Ravi. Ravi later pays ₹300 for Asha’s meal. Only Asha is selected for the meal.

| Traveller | Paid | Share of expenses | Balance |
| --- | ---: | ---: | --- |
| Asha | ₹900 | ₹750 | Receives ₹150 |
| Ravi | ₹300 | ₹450 | Owes ₹150 |

Ravi pays Asha ₹150 outside the app and records the repayment. Both balances reach zero. The trip total stays at ₹1,200.

## How it works

- Choose a payer and the people who shared each expense. Preview their shares before saving.
- A local text classifier suggests a category from the description. You can override it.
- The calculator works in integer paise. Leftover paise go to participants in selection order, one each.
- Smart settle pairs the largest debtor with the largest creditor until balances reach zero.
- Add TallyRoam to a phone’s home screen using the browser menu. Shared trips require an internet connection.

## Run the sample locally

Use Node.js 22 or newer and npm. From the repository root, run

```sh
npm ci
npm test
npm run build
npx serve public
```

Open the local address printed by the server. The sample uses browser storage. On a plain static server the cloud-services warning is expected because Firebase Hosting provides the project configuration.

## Deploy a separate instance

1. Create a dedicated Firebase project and register a web app with Firebase Hosting.
2. Enable Google and Email/Password in Authentication. Set a support email and confirm your hosting domain is authorized.
3. Create the default Cloud Firestore database in production mode. Review [firestore.rules](firestore.rules) before deployment.
4. Build as above. Replace YOUR_PROJECT_ID below with your own Firebase project ID. Deployment replaces that project’s Hosting release and Firestore rules.

```sh
npx firebase-tools login
npx firebase-tools deploy --project YOUR_PROJECT_ID --only firestore:rules,hosting
```

## Project structure

| File | Responsibility |
| --- | --- |
| [src/page.tsx](src/page.tsx) | React dashboard, expense entry and group controls |
| [src/math.js](src/math.js) | Expense allocation, settlement and category suggestions |
| [src/cloud.js](src/cloud.js) | Firestore membership and expense records |
| [src/login.jsx](src/login.jsx) | Firebase Authentication |
| [test/split.test.js](test/split.test.js) | Accounting and classification tests |

## Sharing and privacy

Treat invitation links as private. Any signed-in person with the link can join and read the trip history. Members can record expenses on behalf of another payer. The app records repayments without moving money. Refresh to see updates from other devices.

© 2026 kartikeyavv
