# MediShare 💊
### Smart Medicine Inventory & Expiry Management System

MediShare is a web-based medicine management application that helps individuals and families organize their medicine inventory, monitor expiry dates, track stock levels and reduce medicine wastage.

## ✨ Features

- **Medicine Management:** Add, view, edit, search and delete medicines.
- **Expiry Tracking:** Monitor expired, expiring-soon and safe medicines.
- **Expiry Rescue:** Identify medicines that need attention before expiry.
- **Stock & Usage Tracking:** Record medicine usage and monitor low stock levels.
- **Family Management:** Assign medicines to family members.
- **Calendar:** Track important medicine expiry dates.
- **Analytics:** Monitor medicine wastage, inventory and expenses.
- **Medicine Passport:** Access medicine-related information.
- **Prescription Scanner:** Support prescription-related medicine management.
- **Smart Storage:** Get medicine storage guidance.

## 🔐 Authentication & Security

- User registration and login using email.
- Email verification through a 6-digit OTP.
- OTP-based password reset functionality.
- OTP expiration after 5 minutes.
- Resend cooldown and limited verification attempts.
- Password hashing using bcrypt.
- JWT-based authentication.

## 📧 Email Verification

MediShare uses Nodemailer with Gmail SMTP to send verification emails.

The email service supports:
- Signup email verification.
- Forgot-password OTP delivery.
- Password reset verification.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| Email Service | Brevo, Gmail SMTP |
| Development Tools | VS Code, Git, GitHub, Postman |
| Deployment | Render |

## 🔗 Project Links

- **Live Website:** https://medishare-1-dpyb.onrender.com
- **Backend API:** https://medishare-zp75.onrender.com
- **GitHub Repository:** https://github.com/advitiandanur10-byte/MediShare-

## 📁 Project Structure

```text
MediShare/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       └── App.css
│
├── server/
│   ├── models/
│   │   ├── User.js
│   │   ├── Medicine.js
│   │   └── EmailOtp.js
│   ├── routes/
│   │   └── authRoutes.js
│   ├── utils/
│   │   └── mailer.js
│   ├── Middleware/
│   ├── .env
│   └── server.js
│
├── .gitignore
├── package.json
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/advitiandanur10-byte/MediShare-.git
cd MediShare-
```

### 2. Install dependencies

Frontend:

```bash
cd client
npm install
```

Backend (in a separate terminal):

```bash
cd server
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the `server` folder.

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_gmail_address
EMAIL_PASS=your_gmail_app_password
MediShare_Brevo=your_Brevo_api
PORT=5000
```

Replace the example values with your own configuration.

**Important:** Use a Gmail App Password for `EMAIL_PASS`. Never upload your `.env` file or expose your credentials publicly.

### 4. Start the application

Backend:

```bash
cd server
node server.js
```

Frontend (in another terminal):

```bash
cd client
npm run dev
```

Open the local URL provided by Vite, usually:

```text
http://localhost:5173
```

If your frontend uses a custom backend URL, configure `VITE_API_URL` in the frontend environment.

## 🚀 Deployment

- **Frontend:** Deployed using Render.
- **Backend:** Deployed using Render.
- **Database:** Hosted on MongoDB Atlas.
- **Email Service:** Gmail SMTP through Nodemailer.

Environment variables must be configured separately in the deployment service. Never commit secret credentials to GitHub.

## 🚀 Future Enhancements

- Improve medicine recognition and information retrieval.
- Enhance prescription-to-inventory reconciliation.
- Expand QR-based medicine identification.
- Add more intelligent medicine insights.

## 👩‍💻 MediShare

**Care • Share • Save**

A project focused on smarter medicine management, responsible medicine usage and reducing household medicine wastage.
