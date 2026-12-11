
# 🧸 ToyVerse – Woodland Wonder

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?logo=javascript)
![CSS3](https://img.shields.io/badge/CSS3-Styling-1572B6?logo=css3)
![Vite](https://img.shields.io/badge/Vite-Build_Tool-646CFF?logo=vite)

A responsive toy e-commerce application developed using React.js, featuring a woodland-inspired interface, interactive product galleries, shopping cart, checkout, customer reviews and an admin dashboard.

## 📌 Project Overview

ToyVerse provides an engaging online toy shopping experience with a catalogue of 40 products. Customers can browse products, manage their wishlist, place orders, track deliveries and submit product reviews.

The project demonstrates component-based development, global state management, responsive web design and e-commerce application workflows.

## ✨ Features

### Customer Module

- **User Authentication:** Registration and login interface.
- **Product Catalogue:** Browse 40 toys with multiple product images.
- **Search and Filtering:** Find products based on categories and keywords.
- **Shopping Cart:** Add, remove and update product quantities.
- **Wishlist:** Save favourite products for future purchases.
- **Checkout:** Multi-step checkout with payment method selection.
- **Order Tracking:** View order history and delivery status.
- **Invoice Generation:** Generate order invoices.
- **Product Reviews:** Submit ratings and reviews after delivery.

### Admin Module

- Dedicated administrative dashboard.
- Customer and order management.
- Order status updates.
- Centralized store management interface.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Component-based frontend development |
| JavaScript | Application logic |
| HTML5 | Website structure |
| CSS3 | Styling and responsive design |
| Context API | Global state management |
| Vite | Development and build tool |
| Git & GitHub | Version control |

## 🧠 React Concepts Implemented

| Concept | Implementation |
|---|---|
| Components | Reusable UI elements |
| Props | Data sharing between components |
| State Management | Managing dynamic application data |
| Context API | Shared authentication and store state |
| Conditional Rendering | Role-based interfaces and dynamic content |
| Event Handling | User interactions and form operations |
| List Rendering | Dynamic product and order displays |

## 📂 Project Structure

```text
ToyVerse/
├── public/
│   ├── favicon.svg
│   └── images/
│       ├── hero/
│       └── products/
├── src/
│   ├── components/
│   ├── context/
│   ├── data/
│   ├── pages/
│   ├── styles/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## ⚙️ Application Workflow

```mermaid
graph TD
    A[Browse Products] --> B[Add to Cart]
    B --> C[Checkout]
    C --> D[Place Order]
    D --> E[Order Tracking]
    E --> F[Delivered]
    F --> G[Product Review]
```

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation and Execution

Clone the repository:

```bash
git clone https://github.com/aswanthrakesh/ToyVerse.git
```

Navigate to the project directory:

```bash
cd ToyVerse
```

Install dependencies:

```bash
npm install
```

Start the application:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

## 🎯 Learning Outcomes

- Developing reusable React components.
- Managing application state using Context API.
- Designing responsive and interactive user interfaces.
- Implementing e-commerce application workflows.
- Developing customer and administrative interfaces.
- Managing projects using Git and GitHub.

## 🔮 Future Enhancements

- Spring Boot REST API integration.
- MySQL database integration.
- JWT-based authentication and authorization.
- Secure payment gateway integration.
- Real-time inventory management.
- Email and order notifications.

The current implementation focuses on frontend development and client-side functionality.

## 👨‍💻 Author

**Kota Aswanth Rakesh**

React Project | ToyVerse – Woodland Wonder

This project was developed as a practical implementation of modern frontend development concepts and e-commerce application design.
