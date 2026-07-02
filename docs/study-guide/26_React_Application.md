# React Application Components

## 1. Introduction
This document details the frontend views, dashboards, components layout, and Stitch design configurations.

## 2. Why do we need it?
Analogy: Storefront window display. The storefront arranges gear cards neatly. The customer clicks details to open popups without leaving the storefront room.

## 3. Where is it located?
frontend/src/pages/
frontend/src/components/

## 4. Code Flow
User Action -> Component Method -> State Transition -> Re-renders specific DOM nodes.

## 5. Class-by-Class Explanation
Catalog.jsx: Grid view of available listings.
Checkout.jsx: Payment checkout sheet.
InvoiceView.jsx: Print-ready tax invoice dashboard.

## 6. Method-by-Method Explanation
Components handle UI rendering, toggle drawers, trigger printable invoice sheets, and bind input forms.

## 7. Database Interaction
None. Frontend communicates asynchronously with endpoints to load listing JSON feeds.

## 8. Request Example
N/A

## 9. Internal Execution
Uses React Router for client routing. Saves auth details inside localStorage context. Enforces PrivateRoute protection on secured panels.

## 10. Common Bugs
Vite build fails due to missing file imports case sensitivity. Solution: Always match package file names exactly.

## 11. Interview Questions
Q1: Explain React Single Page Application routing.
Answer: React Router intercepts link clicks, swapping layout components dynamically without reloading the HTML page.

## 12. Summary
Key Takeaways: React routes, pages, and components deliver a responsive, styled single-page application experience.
