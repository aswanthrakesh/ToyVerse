
<div align="center">

# ToyVerse

### Discover. Play. Imagine.

A modern and responsive toy e-commerce platform.

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

</div>

---

## Overview

**ToyVerse** is a responsive toy e-commerce application
that provides an interactive shopping experience through
a woodland-inspired user interface.

The application brings together product discovery,
shopping cart management, checkout, order tracking,
customer reviews and administrative operations.

---

## Key Features

| Customer Experience | Store Administration |
| :--- | :--- |
| User registration and login | Admin dashboard |
| Catalogue of 40 toy products | Order management |
| Product search and filtering | Order status updates |
| Interactive product galleries | Customer management |
| Shopping cart and wishlist | Store management |
| Multi-step checkout | |
| Order tracking and invoices | |
| Product ratings and reviews | |

### Product Review System

- Reviews are associated with individual products.
- Customers can review purchased products after delivery.
- Product ratings and customer feedback are displayed
  on the respective product interface.

---

## Technology Stack

| Technology | Implementation |
| :--- | :--- |
| React.js | Component-based frontend |
| JavaScript | Application functionality |
| CSS3 | Styling and responsive layouts |
| Context API | Global state management |
| Vite | Development and production builds |
| Git & GitHub | Version control |

---

## Project Structure

```text
ToyVerse/
├── public/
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
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

---

## Getting Started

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

Create a production build:

```bash
npm run build
```

---

## Application Workflow

```mermaid
flowchart TD
    A[Login or Register] --> B[Browse Products]
    B --> C[Add to Cart]
    C --> D[Checkout]
    D --> E[Place Order]
    E --> F[Track Order]
    F --> G[Delivered]
    G --> H[Submit Product Review]
```

---

## Future Enhancements

- Spring Boot backend integration
- MySQL database integration
- JWT authentication and authorization
- Secure payment gateway
- Real-time inventory management
- Email and order notifications

The current implementation focuses on frontend
development and client-side functionality.

---

## Developer

**Aswanth Rakesh**

Java Full Stack Developer

[![GitHub](https://img.shields.io/badge/GitHub-aswanthrakesh-181717?style=for-the-badge&logo=github)](https://github.com/aswanthrakesh)

---

<div align="center">

**ToyVerse — Bringing imagination to life.**

</div>
