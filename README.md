# 🌱 Fertilizer SaaS

A **multi-tenant SaaS platform** for fertilizer retailers to manage inventory, sales, customers, and GST compliance. Built with React, MUI, and Supabase.

## 🚀 Features

### ✅ Core Features
- **Multi-tenant architecture** with organization isolation
- **Role-based access control** (Owner, Admin, Staff, Viewer)
- **Product inventory management** with stock tracking
- **Point of Sale (POS)** system with barcode support
- **Customer & supplier management**
- **Sales & purchase order management**
- **GST compliance** for India (HSN codes, tax calculations)
- **Real-time stock updates**
- **Dark/light theme** with professional design

### 🎯 Business Features
- **Credit sales & payment tracking**
- **Low stock alerts**
- **Batch tracking** for products with expiry
- **Multi-location support** (planned)
- **E-invoice generation** (planned)
- **GSTR-1 & GSTR-3B reports** (planned)
- **Profit margin analysis**

### 🔧 Technical Features
- **Offline-first POS** with sync
- **Responsive design** (mobile, tablet, desktop)
- **PWA support** for mobile installation
- **Real-time updates** via Supabase Realtime
- **Comprehensive security** with RLS policies
- **Performance optimized** with React Query caching

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Material-UI v5** for components
- **React Router** for navigation
- **React Query** for server state
- **Zustand** for client state
- **Vite** for development

### Backend
- **Supabase** (PostgreSQL + Auth + Realtime + Edge Functions)
- **Row Level Security** for multi-tenancy
- **Edge Functions** for business logic

### Additional Services
- **Stripe** for SaaS billing (optional)
- **Vercel/Netlify** for hosting
- **Sentry** for error tracking (optional)

## 📁 Project Structure

```
fertilizer-saas/
├── src/
│   ├── components/           # Reusable UI components
│   │   ├── layout/          # Layout components (AppShell, Sidebar)
│   │   ├── pos/             # POS-specific components
│   │   ├── forms/           # Form components
│   │   └── ui/              # Basic UI components
│   ├── pages/               # Route components
│   │   ├── auth/            # Authentication pages
│   │   ├── dashboard/       # Dashboard page
│   │   ├── inventory/       # Product management
│   │   ├── pos/             # Point of Sale
│   │   ├── sales/           # Sales management
│   │   ├── customers/       # Customer management
│   │   └── reports/         # Reports and analytics
│   ├── hooks/               # Custom React hooks
│   ├── stores/              # Zustand stores
│   ├── lib/                 # Utility libraries
│   ├── types/               # TypeScript type definitions
│   ├── utils/               # Helper functions
│   └── theme/               # MUI theme configuration
├── supabase/
│   ├── migrations/          # Database migrations
│   └── functions/           # Edge functions
├── public/                  # Static assets
└── docs/                    # Documentation
```

## 🚀 Quick Start

### Prerequisites
- **Node.js 18+**
- **npm or yarn**
- **Supabase account**
- **Git**

### 1. Clone & Install
```bash
git clone <repository-url>
cd fertilizer-saas
npm install
```

### 2. Environment Setup
```bash
cp .env.example .env
```

Fill in your environment variables:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_key (optional)
```

### 3. Database Setup
```bash
# Install Supabase CLI
npm install -g supabase

# Start local Supabase (optional for development)
supabase start

# Run migrations
supabase db reset

# Generate TypeScript types
npm run supabase:gen-types
```

### 4. Development
```bash
npm run dev
```

Visit `http://localhost:3000`

## 🏗 Development Guide

### Sprint Planning (8 Sprints)

#### Sprint 1: Tenancy & Auth (3-4 days)
- ✅ Multi-tenant database schema
- ✅ Row Level Security policies
- ✅ Organization switcher
- ✅ User authentication flows

#### Sprint 2: Inventory Management (4-5 days)
- Product CRUD with MUI DataGrid
- CSV import functionality
- Stock warnings
- Category management

#### Sprint 3: POS System (1 week)
- Shopping cart interface
- Barcode scanning
- Payment processing
- Receipt generation
- Stock decrement automation

#### Sprint 4: Purchases & Suppliers (4-5 days)
- Purchase order creation
- Supplier management
- Stock increment on receiving
- File attachments

#### Sprint 5: Customer & Ledger (4 days)
- Customer management
- Credit sales tracking
- Payment recording
- Account statements

#### Sprint 6: Reports & GST (1 week)
- Sales reports
- Inventory reports
- GST compliance reports (GSTR-1, HSN summary)
- Dashboard analytics

#### Sprint 7: SaaS Features (4-5 days)
- Stripe integration
- Plan limits enforcement
- Billing management
- Trial handling

#### Sprint 8: Polish & Performance (1 week)
- Offline support
- Real-time updates
- Performance optimization
- Mobile responsiveness
- Accessibility

### Key Commands

```bash
# Development
npm run dev              # Start development server
npm run build           # Production build
npm run preview         # Preview production build

# Database
npm run supabase:start  # Start local Supabase
npm run supabase:reset  # Reset database
npm run db:migrate      # Run migrations
npm run supabase:gen-types  # Generate types

# Code Quality
npm run lint            # ESLint
npm run format          # Prettier
npm run test            # Run tests
npm run test:e2e        # E2E tests
```

## 🔐 Security Features

- **Row Level Security (RLS)** for data isolation
- **JWT-based authentication**
- **Role-based permissions**
- **SQL injection protection**
- **CORS policies**
- **Rate limiting** on Edge Functions
- **Input validation** and sanitization

## 📊 Database Schema

### Core Tables
- `organizations` - Tenant isolation
- `memberships` - User-organization relationships
- `products` - Inventory items with GST fields
- `customers` - Customer management
- `sales` - Transaction records
- `purchase_orders` - Procurement tracking

### Key Relationships
- Multi-tenant: All tables have `org_id` with RLS
- Audit trail: `created_at`, `updated_at`, `created_by`
- Stock tracking: Automatic triggers on sales/purchases

## 🎨 Design System

### Colors
- Primary: `#10b981` (Green)
- Secondary: `#2563eb` (Blue)
- Background Light: `#f7f8fa`
- Background Dark: `#0f172a`

### Typography
- Font: Inter (primary), Roboto (fallback)
- Scale: 12px - 40px with consistent line heights

### Components
- Consistent 12px border radius
- Subtle shadows with theme-aware colors
- Accessible color contrast ratios

## 🚢 Deployment

### Frontend (Vercel/Netlify)
```bash
npm run build
# Deploy to your preferred platform
```

### Backend (Supabase)
```bash
# Deploy Edge Functions
supabase functions deploy

# Apply migrations to production
supabase db push
```

### Environment Variables
Set production environment variables in your hosting platform.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Use ESLint and Prettier
- Write meaningful commit messages
- Test your changes
- Update documentation

## 📋 Roadmap

### Phase 1 (Current)
- ✅ Core multi-tenant infrastructure
- ✅ Basic inventory management
- 🚧 POS system
- 🚧 Sales & purchase management

### Phase 2
- Multi-location support
- Advanced reporting
- E-invoice integration
- Mobile app (React Native)

### Phase 3
- AI-powered inventory insights
- B2B marketplace integration
- Advanced analytics
- API for third-party integrations

## 📞 Support

- 📧 Email: support@fertilizer-saas.com
- 📖 Documentation: [docs.fertilizer-saas.com]
- 🐛 Bug Reports: [GitHub Issues]
- 💬 Community: [Discord/Slack]

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Built with ❤️ for the agricultural community**
