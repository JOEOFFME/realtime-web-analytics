# SmartShop Frontend — Real-Time Event Simulation Platform

## Overview

This frontend application simulates a modern e-commerce user journey and generates
real-time behavioral events for a streaming data pipeline.

It is designed to work with:
- FastAPI backend (event ingestion)
- Kafka (event streaming)
- Spark Structured Streaming (Scala)
- Real-time dashboard (analytics / ML)

---

## Main Objective

The frontend simulates realistic user interactions such as:

- browsing products
- viewing product details
- adding/removing items from cart
- logging in
- completing a purchase

Each action generates structured events sent to the backend.

---

## Tech Stack

- HTML5
- CSS3 (custom design system)
- Vanilla JavaScript (ES Modules)
- LocalStorage (user/session/cart simulation)
- Fetch API (HTTP communication)

---
## How to test
- frontend/src/pages/ then open login.html on a live server
  
## Project Structure

```text
frontend/
├── src/
│   ├── pages/
│   │   ├── index.html
│   │   ├── products.html
│   │   ├── product-detail.html
│   │   ├── cart.html
│   │   ├── login.html
│   │   └── purchase-success.html
│   │
│   ├── css/
│   │   ├── style.css
│   │   ├── product-detail.css
│   │   ├── cart.css
│   │   ├── login.css
│   │   └── purchase-success.css
│   │
│   ├── js/
│   │   ├── api.js
│   │   ├── events.js
│   │   ├── products.js
│   │   ├── product-detail.js
│   │   ├── cart.js
│   │   ├── login.js
│   │   └── purchase-success.js
│   │
│   └── assets/
│       └── images/products/
│
└── README.md
