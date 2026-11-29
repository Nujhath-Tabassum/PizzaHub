<div align="center">

# 🍕 PizzaHub

### Your Cravings, Our Passion!

A full-stack pizza ordering and delivery platform connecting customers, restaurant vendors, and administrators.

<br/>

<a href="https://pizza-hub-two-ashy.vercel.app/">
  <img src="https://img.shields.io/badge/🚀_EXPLORE_LIVE_WEBSITE-a51d26?style=for-the-badge" alt="Explore PizzaHub"/>
</a>

<br/><br/>

<a href="https://github.com/Nujhath-Tabassum/PizzaHub">
  <img src="https://img.shields.io/badge/Frontend-Repository-181717?style=for-the-badge&logo=github" alt="Frontend Repository"/>
</a>
<a href="https://github.com/Nujhath-Tabassum/PizzaHub-server">
  <img src="https://img.shields.io/badge/Backend-Repository-181717?style=for-the-badge&logo=github" alt="Backend Repository"/>
</a>

<br/><br/>

![Next.js](https://img.shields.io/badge/Next.js-Black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express)

</div>

---

## 🧭 Explore PizzaHub

<div align="center">

[✨ Features](#-features) •
[🛠️ Tech Stack](#️-technology-stack) •
[⚙️ Installation](#️-installation--setup) •
[📁 Structure](#-project-structure) •
[👩‍💻 Developer](#-developer)

</div>

---

## 📖 About PizzaHub

**PizzaHub** is a full-stack pizza ordering and delivery platform designed to simplify online food ordering and restaurant management.

Customers can discover menu items, place orders, save delivery addresses, and track their orders. Vendors can manage restaurant menus and handle incoming orders, while administrators manage users, menu approvals, and platform activities.

The platform combines secure authentication, role-based dashboards, subscription payments, email notifications, and a responsive interface.

---

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

### 👤 Customer

- Browse and search pizza menus.
- Filter and sort menu items.
- View item details.
- Place orders.
- Save multiple delivery addresses.
- Select saved addresses at checkout.
- Track order status.
- Cancel pending orders.
- Rate and review eligible items.
- Manage favorite items.
- Unlock achievements.

</td>
<td width="50%" valign="top">

### 🏪 Vendor

- Manage restaurant profiles.
- Add, edit, and delete menu items.
- Upload images using ImgBB.
- Submit items for admin approval.
- View customer orders.
- Accept or reject orders.
- Manage Premium subscriptions.
- Access unlimited active menu items with Premium.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🛡️ Administrator

- Dashboard statistics and charts.
- Manage customers and vendors.
- Review menu submissions.
- Approve or reject menu items.
- Manage published items.
- View platform transactions.

</td>
<td width="50%" valign="top">

### 🌟 Additional Features

- Email/password authentication.
- Google OAuth.
- Role-based access control.
- Dark and light themes.
- Order email notifications.
- Stripe subscription checkout.
- Responsive design.

</td>
</tr>
</table>

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS, ShadCN UI |
| UI & Animation | Lucide React, Motion |
| Authentication | Better Auth, Google OAuth |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Image Hosting | ImgBB |
| Payments | Stripe |
| Email | Nodemailer |
| JWT Verification | JOSE |

---

## 🏗️ How It Works

```mermaid
flowchart TD
    A[PizzaHub Platform] --> B[Next.js Frontend]
    B --> C[Customer Dashboard]
    B --> D[Vendor Dashboard]
    B --> E[Admin Dashboard]

    B <--> F[Express Backend API]
    F <--> G[(MongoDB Database)]

    F --> H[Better Auth / JWT]
    F --> I[Stripe Payments]
    F --> J[ImgBB Image Upload]
    F --> K[Nodemailer Notifications]
```

---

## 🔗 Project Repositories

| Repository | Description |
|---|---|
| 💻 [PizzaHub Frontend](https://github.com/Nujhath-Tabassum/PizzaHub) | Next.js application |
| ⚙️ [PizzaHub Backend](https://github.com/Nujhath-Tabassum/PizzaHub-server) | Express.js API |

---

## ⚙️ Installation & Setup

<details>
<summary><b>📦 Step 1 — Clone the Frontend</b></summary>

```bash
git clone https://github.com/Nujhath-Tabassum/PizzaHub.git

cd PizzaHub

npm install
```

</details>

<details>
<summary><b>⚙️ Step 2 — Clone the Backend</b></summary>

Open another terminal:

```bash
git clone https://github.com/Nujhath-Tabassum/PizzaHub-server.git

cd PizzaHub-server

npm install
```

</details>

<details>
<summary><b>🔐 Step 3 — Configure Environment Variables</b></summary>

Create `.env.local` in the frontend directory.

**Frontend — `.env.local`**

```env
NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_BETTER_AUTH_URL=
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
```

Create `.env` in the backend directory.

**Backend — `.env`**

```env
PORT=5000
CLIENT_URL=http://localhost:3000

MONGODB_URI=
MONGODB_DB_NAME=PizzaHub

BETTER_AUTH_URL=
BETTER_AUTH_SECRET=

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PREMIUM_PRICE_ID=

EMAIL_USER=
EMAIL_APP_PASSWORD=

IMGBB_API_KEY=
```

Replace the empty values with your actual configuration.

> Never commit environment files containing credentials or secret keys.

</details>

<details>
<summary><b>▶️ Step 4 — Run the Backend</b></summary>

```bash
npm run dev
```

Backend:

`http://localhost:5000`

</details>

<details>
<summary><b>🖥️ Step 5 — Run the Frontend</b></summary>

Open another terminal:

```bash
npm run dev
```

Frontend:

`http://localhost:3000`

Open the frontend URL in your browser.

</details>

---

## 📁 Project Structure

<details>
<summary><b>💻 Frontend Structure</b></summary>

```text
PizzaHub/
├── app/
│   ├── admin/
│   ├── customer/
│   ├── vendor/
│   └── ...
├── components/
├── lib/
├── public/
├── package.json
└── README.md
```

</details>

<details>
<summary><b>⚙️ Backend Structure</b></summary>

```text
PizzaHub-server/
├── config/
├── middleware/
├── routes/
├── utils/
├── index.js
└── package.json
```

</details>

---

## 🚀 Explore the Project

<div align="center">

### Ready to explore PizzaHub?

<a href="https://pizza-hub-two-ashy.vercel.app/">
  <img src="https://img.shields.io/badge/VISIT_PIZZAHUB_NOW-a51d26?style=for-the-badge&logo=vercel&logoColor=white" alt="Visit PizzaHub"/>
</a>

<br/><br/>

<a href="https://github.com/Nujhath-Tabassum/PizzaHub">Frontend Source Code</a>
&nbsp; • &nbsp;
<a href="https://github.com/Nujhath-Tabassum/PizzaHub-server">Backend Source Code</a>

</div>

---

## 👩‍💻 Developer

<div align="center">

<a href="https://github.com/Nujhath-Tabassum">
  <img src="https://github.com/Nujhath-Tabassum.png" width="120" alt="Developer GitHub Avatar"/>
</a>

### Syeda Nujhath Tabassum

**Frontend Developer | CSE Student**

<a href="https://github.com/Nujhath-Tabassum">
  <img src="https://img.shields.io/badge/GitHub-Visit_Profile-181717?style=for-the-badge&logo=github" alt="GitHub Profile"/>
</a>

</div>

---

<div align="center">

### 🍕 Made with passion for pizza lovers!

**PizzaHub © 2026**

</div>
