# KoolzFits Razorpay starter

## What is included
- `public/index.html`: responsive storefront, bag/cart, customer details and Razorpay Checkout button.
- `server.js`: backend creates Razorpay Orders and verifies payment signatures.
- `.env.example`: environment-variable template. Copy to `.env` and fill it privately.
- `package.json`: Node.js dependencies.

## Run locally
1. Install Node.js (18 or newer).
2. In this folder run: `npm install`
3. Copy `.env.example` to `.env`.
4. In the Razorpay Dashboard, use TEST MODE and put the test Key ID and Key Secret in `.env`.
5. Run: `npm start`
6. Open `http://localhost:3000`.

## Important before going live
- This is a starter, not a production-ready store. Do not accept live payments yet.
- A parent/guardian must own and manage the merchant account and complete Razorpay's age, identity, bank and business verification requirements. Do not bypass those checks.
- Never put `RAZORPAY_KEY_SECRET` in frontend HTML, screenshots, GitHub or public hosting.
- Replace demo products/prices in both the HTML and server catalogue with your real POD catalogue. Server-side prices are authoritative.
- Add a database, stock/size validation, order emails, refund/cancellation handling, privacy policy, terms, shipping/return policy and customer support details.
- Add a verified-payment webhook and idempotency before production. Only after payment is verified should you send the order to Qikink/Printrove. The current sample does not save orders or send them to a POD provider.
- Test successful, failed and cancelled payments in Razorpay TEST MODE first.
