# PayFlow — Your Money. Your Way.

PayFlow is a modern digital payment application designed to make everyday financial transactions simple, convenient, and secure.

Built with React, Node.js, Express, and MongoDB, PayFlow provides users with a digital wallet experience where they can manage funds, send money, pay bills, and monitor transactions.

## Application Preview

### PayFlow Dashboard

![PayFlow Dashboard](src/assets/payflow-dashboard.png)
### PayFlow Login

![PayFlow Login](src/assets/payflow-login.png)
### PayFlow Registration

![PayFlow Registration](src/assets/payflow-register.png)

## Features

- **User Authentication** — Account registration, login, email verification, and password recovery.
- **Digital Wallet** — View available balance and manage wallet funds.
- **Wallet Funding** — Fund wallets using Paystack.
- **Money Transfers** — Send money to other registered users.
- **Airtime Payments** — Purchase demo airtime.
- **Bill Payments** — Make demo electricity bill payments.
- **Transaction History** — View and manage transaction records.
- **Transaction Details** — View individual transaction information.
- **PDF Receipts** — Download transaction receipts.
- **Responsive Interface** — Modern interface with animated backgrounds.
- **Dashboard Analytics** — View income, spending, and wallet activity.

## Technologies Used

### Frontend
- React
- Vite
- Tailwind CSS
- Framer Motion
- React Router
- Lucide React
- Axios

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- Bcrypt
- Nodemailer

### Payment Integration
- Paystack

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- MongoDB Atlas account or MongoDB database

### Installation

1. Clone the repository:

```bash
git clone https://github.com/MiriamAsu/PayFlow.git
```

2. Navigate into the project folder:

```bash
cd PayFlow
```

3. Install dependencies:

```bash
npm install
```

4. Create your environment configuration file:

Copy `.env.example` to `.env` and provide your own configuration values.

Never upload your `.env` file or expose your private API keys.

5. Start the backend:

```bash
npm run server:dev
```

6. Open another terminal and start the frontend:

```bash
npm run dev
```

7. Open the local development URL displayed by Vite, usually:

```text
http://localhost:5173
```

## Environment Variables

The backend requires environment variables for:

- MongoDB connection
- JWT authentication
- Frontend URL
- Email configuration
- Paystack payment integration

Use `.env.example` as your configuration guide.

## Project Status

PayFlow is a personal development project built to demonstrate full-stack web development, payment integration, authentication, database management, and modern frontend design.

**Note:** Airtime and electricity payments currently use demo functionality. Paystack should be configured with test credentials during development.

## Author

**Miriam Asuquo**

GitHub: [MiriamAsu](https://github.com/MiriamAsu)

---

Built with dedication using React and Node.js.