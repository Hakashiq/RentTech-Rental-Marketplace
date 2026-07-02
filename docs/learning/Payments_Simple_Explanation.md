# RentTech Payments & Deposits: Simple Explanation

Welcome! This guide explains how RentTech's **Mock Payment System** and **Security Deposit Lifecycle** work in plain English. No coding experience required.

---

## 1. Why Marketplaces Separate Rental Payments and Security Deposits

In a peer-to-peer (P2P) rental marketplace, two types of charges exist:
1.  **Rental Charges**: The actual fee the renter pays for using the equipment (e.g. ₹500/day). This money is earned by the owner.
2.  **Security Deposit**: A temporary safety deposit (e.g. ₹1000) collected to protect the owner's valuable gear from damage, theft, or late return. This money is held securely and returned to the renter once the equipment is returned safely.

By separating them:
*   We can refund the security deposit *independently* without affecting the completed rental earnings.
*   We protect renters by ensuring deposits are held in escrow rather than paid directly to the owner's bank account, where they might be difficult to retrieve.

---

## 2. Why Booking and Payment are Separate Concepts

It is tempting to store payment details directly inside the booking table. However, separating them is a critical best practice:

*   **Single Booking, Multiple Payments**: If a renter's payment fails, they can retry. By separating them, we can keep multiple payment attempt records (e.g. a FAILED card transaction followed by a SUCCESS UPI transaction) linked to a single booking.
*   **Separation of Concerns**: Booking manages the *physical rental lifecycle* (dates, approval, completion). Payment manages the *financial lifecycle* (amounts, refunds, transaction references). Keeping them separate prevents database updates in one flow from corrupting the other.

---

## 3. Difference Between Authorization and Capture

In modern payment systems, transactions happen in two steps:

```mermaid
sequenceDiagram
    autonumber
    Renter->>Gateway: 1. Authorize (Hold funds on card)
    Gateway-->>Owner: Funds locked, cannot be spent
    Owner->>Renter: Hand over DSLR Camera
    Owner->>Gateway: 2. Capture (Claim locked funds)
    Gateway-->>Owner: Transfer money to Owner bank account
```

1.  **Authorization**: The bank checks if the renter has enough money and *locks* the amount on their card. The money hasn't left the renter's account yet, but they cannot spend it elsewhere.
2.  **Capture**: The server claims the locked funds once the service is confirmed (e.g., when the owner accepts the booking).

For security deposits, marketplaces often **Authorize** the deposit amount at checkout, keeping it locked for up to 7 days, and only **Capture** it if the gear is returned damaged. If returned safely, the authorization is simply cancelled (released), which is faster and incurs no refund transaction fees.

---

## 4. Why We Use a Mock Payment System

In the **Placement Edition** (development/interview showcase), we use a mock payment simulator rather than integrating real gateways (like Stripe or Razorpay):
*   **Cost**: Real gateways require active merchant accounts, API keys, and business verification.
*   **Simulation**: Developers can select a toggle ("Simulate SUCCESS" or "Simulate FAILED") to easily test how the system reacts to payment failures, retries, and invoice generations without spending real money.

---

## 5. How Stripe or Razorpay would integrate in Production

To transition this to production, we would replace the mock code with a real gateway integration flow:

```mermaid
graph TD
    A[Renter clicks Pay Now] --> B[Backend creates Stripe PaymentIntent]
    B --> C[Backend returns Client Secret to Browser]
    C --> D[Stripe Elements Form collects card info securely]
    D --> E[Stripe processes charge on card]
    E --> F[Stripe Webhook notifies Backend of SUCCESS or FAILURE]
    F --> G[Backend updates Payment & Booking status]
```

1.  **Stripe SDK**: We would import the Stripe/Razorpay library.
2.  **PaymentIntent**: Instead of creating a completed `Payment` row instantly, the backend requests Stripe to create a `PaymentIntent` and returns a `client_secret` token.
3.  **Secure Collect**: The browser uses the Stripe SDK (Stripe Elements) to securely collect card info. The card details *never* touch RentTech servers, reducing security compliance (PCI-DSS) overhead.
4.  **Webhooks**: Stripe sends an asynchronous HTTP POST request (Webhook) to RentTech when the transaction is completed. The backend processes this Webhook to transition the booking status to `CONFIRMED`.

---

## 6. Frequently Asked Interview Questions

### Q1: How did you ensure a renter cannot pay for another user's booking?
> **Answer**: The backend verifies that the authenticated user email matches the renter email on the booking record before creating a payment transaction. If they do not match, it throws an `AccessDeniedException` (returns 403 Forbidden).

### Q2: Why did you store `invoice_number` as a distinct field instead of using the primary key `id`?
> **Answer**: Database IDs are sequential and predictable. Exposing them in invoices allows competitors or malicious actors to scrape order volumes (e.g., seeing invoice #5 and then #6 means only 1 sale occurred). Generating unique numbers like `INV-20260702-900762` hides internal data and looks professional.

### Q3: Why is security deposit refund restricted to the COMPLETED booking status?
> **Answer**: Refunding a deposit before the renter returns the equipment leaves the owner vulnerable. Enforcing that the booking must be `COMPLETED` ensures the owner has inspected and safely checked in the gear before the admin releases the deposit funds.
