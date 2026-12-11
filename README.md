# ToyVerse — Woodland Wonder

React and Vite toy storefront with customer accounts, catalogue, cart, checkout, order tracking, reviews and administration.

## Run locally

```sh
npm install
npm run dev
```

Administrator: admin@toyverse.com / ToyVerseAdmin123.

## Current architecture

Data is stored in browser storage. Authentication and administrator permissions are client-side only and are not production security. Payments are simulated; no money is collected or shipments dispatched. Password reset does not send email or OTP. Use fictional account information. Product imagery is AI-generated illustrative photography. Spring Boot, MySQL and server-side authentication are future integration work.

Existing browser storage identifiers are retained for compatibility.
