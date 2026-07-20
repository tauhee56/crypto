# CryptoVault - Professional Crypto On-Ramp Wallet

A comprehensive, enterprise-grade cryptocurrency wallet application with fiat on-ramp, multi-role support system, and advanced admin controls. Built with Next.js, Express, TypeScript, Prisma, and PostgreSQL.

## 🌟 Features

### Customer Features
- **Secure Wallet Management**
  - Non-custodial wallets with AES-256 encrypted private keys
  - Multi-network support (Sepolia testnet and mainnet)
  - Real-time wallet balance tracking
  - QR code generation for easy sharing

- **Fiat to Crypto On-Ramp**
  - Manual bank deposit verification
  - Automated deposit approval workflow
  - Dynamic exchange rate calculation
  - Receipt upload and management

- **Cryptocurrency Transactions**
  - Send USDT globally with minimal fees
  - Instant fund transfers between wallets
  - Comprehensive transaction history
  - Real-time blockchain confirmation tracking

- **Withdrawal Management**
  - Request withdrawals with custom amounts
  - Bank account or wallet address options
  - Admin approval workflow
  - Transaction hash tracking

- **User Dashboard**
  - Real-time analytics and charts
  - Transaction history with filtering
  - Wallet performance metrics
  - Quick action buttons

- **Support & Notifications**
  - Real-time notification system
  - Support ticket creation and tracking
  - Live chat with support staff
  - Push notifications for updates

- **Referral System**
  - Unique referral codes per user
  - Referral tracking and rewards
  - Commission tracking
  - Referral analytics

- **Settings & Security**
  - Profile management
  - Password management
  - Two-factor authentication ready
  - Account activity logs
  - Email verification

### Support Staff Features
- **Ticket Management Dashboard**
  - View all open tickets
  - Prioritization system (Urgent, High, Medium, Low)
  - Ticket categorization
  - Status tracking (Open, In Progress, Resolved, Closed)

- **User Management**
  - View user accounts
  - Freeze/unfreeze accounts
  - User activity monitoring
  - Account verification

- **Live Chat System**
  - Real-time messaging with customers
  - Document/screenshot sharing
  - Chat history
  - Online status indication

- **Request Management**
  - Account update requests
  - Payment verification tasks
  - Document review
  - User activity history

- **Operations**
  - Deposit approval/rejection
  - Withdrawal processing
  - Account freeze/unfreeze
  - Warning message broadcasting

- **Analytics**
  - Ticket resolution times
  - Customer satisfaction scores
  - Ticket category breakdown
  - Staff performance metrics

### Admin Panel Features
- **Dashboard Analytics**
  - System-wide statistics
  - User growth charts
  - Transaction volume analytics
  - Revenue metrics

- **User Management**
  - Complete user database
  - Role assignment
  - Account status management
  - Activity audit logs

- **Role & Access Control**
  - Create custom roles
  - Permission management
  - Role-based access control (RBAC)
  - Admin activity logging

- **Wallet Management**
  - Monitor all wallets
  - Wallet freeze/unfreeze
  - Balance verification
  - Network management

- **Deposit Management**
  - Batch approval/rejection
  - Exchange rate management
  - Manual exchange rate overrides
  - Deposit analytics

- **Withdrawal Management**
  - Process withdrawals
  - Transaction tracking
  - Withdrawal limits configuration
  - Failed transaction management

- **Cryptocurrency Settings**
  - Multiple price API providers (CoinGecko, Binance, Kraken)
  - Real-time price updates
  - Fallback provider management
  - Update frequency configuration

- **CMS Management**
  - Homepage content
  - Banner management
  - Terms & Conditions
  - Privacy Policy
  - FAQ management

- **Broadcast System**
  - System-wide notifications
  - Targeted user notifications
  - Maintenance messages
  - Security alerts

## 📁 Project Structure

```
crypto-wallet/
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── auth.ts          # Authentication endpoints
│   │   │   ├── wallet.ts        # Wallet management
│   │   │   ├── transactions.ts  # Transaction endpoints
│   │   │   ├── deposits.ts      # Deposit management
│   │   │   ├── withdrawals.ts   # Withdrawal management
│   │   │   ├── support.ts       # Support ticket system
│   │   │   ├── notifications.ts # Notification system
│   │   │   ├── referrals.ts     # Referral system
│   │   │   ├── crypto.ts        # Crypto price endpoints
│   │   │   └── admin.ts         # Admin endpoints
│   │   ├── middleware/
│   │   │   ├── auth.ts          # Authentication & role-based access
│   │   │   └── errorHandler.ts  # Error handling
│   │   ├── services/
│   │   │   └── walletService.ts # Wallet operations
│   │   ├── utils/
│   │   │   ├── email.ts         # Email notifications
│   │   │   ├── encryption.ts    # Encryption utilities
│   │   │   └── logger.ts        # Logging
│   │   ├── lib/
│   │   │   └── prisma.ts        # Prisma client
│   │   └── server.ts            # Express app setup
│   ├── prisma/
│   │   ├── schema.prisma        # Database schema
│   │   └── seed.ts              # Database seeding
│   └── docker/config files
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx         # Landing page
│   │   │   ├── layout.tsx       # Root layout
│   │   │   ├── auth/            # Authentication pages
│   │   │   ├── dashboard/       # Customer dashboard
│   │   │   ├── support/         # Support staff panel
│   │   │   └── admin/           # Admin panel
│   │   ├── components/          # Reusable components
│   │   ├── lib/                 # Utilities
│   │   └── store/               # Zustand state management
│   └── config files
│
└── docker-compose.yml           # Multi-container setup
```

## 🗄️ Database Schema

### Core Models
- **User**: User accounts with roles (USER, SUPPORT, MANAGER, ADMIN)
- **Wallet**: Crypto wallets with encrypted private keys
- **Transaction**: On-chain and off-chain transactions
- **Deposit**: Fiat deposit requests and tracking
- **Withdrawal**: Crypto withdrawal requests

### Support System
- **SupportTicket**: Support tickets with priority and status
- **SupportMessage**: Messages within tickets
- **UserActivity**: Activity logging for audits

### Additional Features
- **Notification**: System and user notifications
- **Referral**: Referral tracking and rewards
- **CMSContent**: Website content management
- **CryptoPriceSetting**: API provider configuration
- **AdminLog**: Admin action audit trails

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 14+
- Docker & Docker Compose (optional)
- Git

### Installation

1. **Clone the repository**
```bash
cd "crypto wallet"
```

2. **Setup Backend**
```bash
cd backend
npm install
cp .env.example .env
# Configure database URL and other variables
npx prisma migrate dev
npx prisma db seed
npm run dev
```

3. **Setup Frontend**
```bash
cd frontend
npm install
npm run dev
```

4. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api
- API Health: http://localhost:5000/api/health

### Environment Variables

**Backend (.env)**
```
DATABASE_URL=postgresql://user:password@localhost:5432/cryptowallet
JWT_SECRET=your-secret-key
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
PORT=5000
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-email@example.com
SMTP_PASS=your-password
```

**Frontend (.env.local)**
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## 📝 API Documentation

### Authentication Endpoints
```
POST   /api/auth/register          # User registration
POST   /api/auth/login             # User login
POST   /api/auth/verify-email      # Verify email
POST   /api/auth/forgot-password   # Password reset
```

### Customer Endpoints
```
GET    /api/wallet                 # Get wallet details
POST   /api/deposits               # Create deposit request
GET    /api/withdrawals            # Get withdrawals
POST   /api/withdrawals            # Request withdrawal
GET    /api/transactions           # Get transaction history
GET    /api/notifications          # Get notifications
```

### Support Endpoints
```
POST   /api/support/tickets        # Create ticket
GET    /api/support/tickets        # Get tickets
POST   /api/support/tickets/:id/messages # Add message
GET    /api/support/admin/tickets  # Admin: Get all tickets
```

### Admin Endpoints
```
GET    /api/admin/users            # Manage users
GET    /api/admin/deposits         # Manage deposits
GET    /api/admin/withdrawals      # Manage withdrawals
POST   /api/crypto/admin/settings  # Configure crypto APIs
```

## 🔐 Security Features

- **Authentication**: JWT-based token authentication
- **Authorization**: Role-based access control (RBAC)
- **Encryption**: AES-256 encryption for private keys
- **Rate Limiting**: API rate limiting (100 req/15min, 20 auth req/hour)
- **Input Validation**: Express-validator on all endpoints
- **Password Security**: bcrypt hashing with salt
- **CORS**: Cross-origin protection
- **Helmet**: HTTP security headers
- **Email Verification**: Email-based account verification
- **Account Freezing**: Admin ability to freeze suspicious accounts

## 📱 Responsive Design

All panels are fully responsive:
- **Desktop**: Full-featured layout
- **Tablet**: Optimized touch interface
- **Mobile**: Simplified navigation with drawer menu

## 🎨 UI/UX Features

- **Dark Theme**: Modern dark mode interface
- **Real-time Updates**: Live data with React Query
- **Smooth Animations**: Framer Motion animations
- **Charts & Analytics**: Recharts for data visualization
- **Toast Notifications**: React Hot Toast
- **Loading States**: Skeleton screens and spinners
- **Error Handling**: Comprehensive error messages

## 🧪 Testing

```bash
# Run backend tests
cd backend
npm run test

# Run frontend tests
cd frontend
npm run test
```

## 🐳 Docker Deployment

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 📊 Performance Optimizations

- **Frontend**: Code splitting, lazy loading, image optimization
- **Backend**: Database indexing, caching, connection pooling
- **API**: Pagination, response compression, pagination
- **Crypto Prices**: Caching with 1-minute TTL

## 🔄 Update Cycle

- **Crypto Prices**: Updated every 60 seconds via CoinGecko API
- **Notifications**: Real-time WebSocket support (ready for implementation)
- **Deposits**: Manual verification + automatic expiry after 7 days

## 📚 Technology Stack

### Frontend
- **Framework**: Next.js 16.1.6
- **UI**: React 19.2.3
- **Styling**: Tailwind CSS 4
- **State Management**: Zustand 5
- **HTTP Client**: Axios
- **Animations**: Framer Motion
- **Charts**: Recharts
- **Icons**: Lucide React
- **Notifications**: React Hot Toast

### Backend
- **Runtime**: Node.js
- **Framework**: Express 4.18
- **Language**: TypeScript 5
- **Database**: PostgreSQL 14
- **ORM**: Prisma 5.7
- **Authentication**: JWT
- **Validation**: Express-validator
- **Encryption**: bcryptjs
- **Security**: Helmet, CORS, Rate-limit
- **Email**: Nodemailer
- **Logging**: Winston

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support, please email support@cryptovault.com or open an issue on GitHub.

## 🗓️ Roadmap

- [ ] WebSocket integration for real-time notifications
- [ ] Two-factor authentication (2FA)
- [ ] Mobile app (React Native)
- [ ] Advanced KYC/AML integration
- [ ] Multi-signature wallet support
- [ ] Smart contract integration
- [ ] Staking rewards system
- [ ] Advanced reporting and analytics

---

**Built with ❤️ by the CryptoVault Team**
