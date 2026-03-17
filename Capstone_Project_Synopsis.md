# CAPSTONE PROJECT SYNOPSIS

## Department of Computer Engineering & Technology
### CSE --- LEVEL 1

---

## STUDENT DETAILS

| Group No: | Students names | PRN | Email, Mobile number | Panel | Sign of student |
|-----------|----------------|-----|---------------------|-------|-----------------|
|           |                |     |                     |       |                 |
|           |                |     |                     |       |                 |
|           |                |     |                     |       |                 |
|           |                |     |                     |       |                 |

---

## PROJECT INFORMATION

**Project Title:**  
Runestone - Enterprise Resource Planning (ERP) System for Manufacturing Industries

**Project Domain:**  
Enterprise Resource Planning (ERP) / Manufacturing Management System / Business Process Automation

**Name of the Company (for Industry Supported Project only):**  
Inew Technologies LLP

**Name of the External Guide (for Industry Supported Project only):**  
[To be filled]

**INHOUSE PROJECT:** YES/NO  
[To be filled]

---

## ABSTRACT

Runestone is a comprehensive Enterprise Resource Planning (ERP) system designed specifically for manufacturing industries to streamline and automate their business processes. The system integrates multiple functional modules including inventory management, production planning, supply chain management, human resource management, and financial operations into a unified platform.

The application is built using modern web technologies with a React-based frontend and Node.js/Express backend, providing a responsive and intuitive user interface. The system implements role-based access control (RBAC) with JWT authentication to ensure secure access to different modules based on user permissions.

**Key Features:**
- **Item Master Management**: Comprehensive management of raw materials, packing materials, finished goods, standard goods, sub-assembly goods, semi-furnished goods, and internal consumables with detailed specifications and formulations.
- **Inventory & Stock Management**: Real-time tracking of inventory levels across multiple locations, stock movements, inward/outward transactions, and material gate passes.
- **Vendor & Customer Management**: Complete vendor and customer relationship management with multi-contact support, quotation management, and vendor item catalogs.
- **Purchase Order Management**: End-to-end purchase order lifecycle from creation to GRN (Goods Receipt Note) processing and vendor payment tracking.
- **Sales & Order Management**: Sales order processing, quotation management, enquiry tracking, and invoice generation with payment tracking.
- **Production Management**: Production planning, work order management, Bill of Materials (BOM) creation, Material Requirements Planning (MRP), and production progress tracking.
- **Quality Control**: Quality inspection and testing modules for ensuring product quality standards.
- **HRMS (Human Resource Management System)**: Employee management, attendance tracking, leave management, payroll processing, advance ledger management, and performance reviews.
- **Gate & Visitor Management**: Visitor records, gate entry registry, and material gate pass management.
- **Machine Maintenance**: Maintenance scheduling and tracking for production machinery.
- **Installation Management**: Tracking of installation projects and related activities.

The system uses MySQL database for data persistence and implements RESTful API architecture for seamless communication between frontend and backend. The modular architecture ensures scalability and maintainability, allowing easy extension of functionality.

---

## HARDWARE & SOFTWARE REQUIREMENTS

### Hardware Requirements:
- **Server**: 
  - Processor: Intel Core i5 or equivalent (minimum)
  - RAM: 8GB (minimum), 16GB (recommended)
  - Storage: 100GB free space (minimum)
  - Network: Stable internet connection for deployment

- **Client/Development Machine**:
  - Processor: Intel Core i3 or equivalent (minimum)
  - RAM: 4GB (minimum), 8GB (recommended)
  - Storage: 20GB free space
  - Display: 1920x1080 resolution (recommended)

### Software Requirements:
- **Operating System**: 
  - Windows 10/11, macOS, or Linux (Ubuntu/Debian)

- **Development Tools**:
  - Node.js (v18 or higher)
  - npm (v9 or higher) or yarn
  - Git (for version control)
  - Code Editor: Visual Studio Code (recommended)

- **Database**:
  - MySQL (v8.0 or higher)
  - MySQL Workbench (optional, for database management)

- **Runtime Environment**:
  - Web Browser: Chrome, Firefox, Edge, or Safari (latest versions)
  - Node.js runtime environment

- **Backend Technologies**:
  - Node.js
  - Express.js
  - TypeScript
  - MySQL2 (database driver)
  - JWT (JSON Web Tokens)
  - bcrypt (password hashing)
  - Resend API (email services)

- **Frontend Technologies**:
  - React 18
  - TypeScript
  - Vite (build tool)
  - Redux Toolkit (state management)
  - React Router v6 (routing)
  - Tailwind CSS (styling)
  - shadcn/ui (UI component library)
  - React Hook Form (form management)
  - Zod (schema validation)
  - Axios (HTTP client)
  - React Query (data fetching)

- **Deployment** (Optional):
  - PM2 (process manager for Node.js)
  - Nginx (reverse proxy)
  - SSL Certificate (for HTTPS)

---

## HIGH LEVEL DESIGN [ARCHITECTURE DIAGRAM/BLOCK DIAGRAM]

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                              │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              React Frontend Application                   │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐ │   │
│  │  │  Pages   │  │Components│  │  Redux   │  │  Router  │ │   │
│  │  │          │  │          │  │  Store   │  │          │ │   │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘ │   │
│  │                                                           │   │
│  │  ┌──────────────────────────────────────────────────┐   │   │
│  │  │         API Client (Axios)                        │   │   │
│  │  │  - Authentication Interceptors                    │   │   │
│  │  │  - Request/Response Handlers                      │   │   │
│  │  └──────────────────────────────────────────────────┘   │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP/REST API
                              │ (JWT Authentication)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      APPLICATION LAYER                           │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │           Express.js Backend Server                       │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │            Middleware Layer                         │  │   │
│  │  │  - Authentication Middleware (JWT)                 │  │   │
│  │  │  - Authorization Middleware (RBAC)                 │  │   │
│  │  │  - CORS, Body Parser, Cookie Parser               │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  │                                                           │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │            Controller Layer                         │  │   │
│  │  │  ┌──────────┐  ┌──────────┐  ┌──────────┐        │  │   │
│  │  │  │  Handler │  │  Service │  │   SQL    │        │  │   │
│  │  │  │  (Routes)│  │  (Logic) │  │ (Queries)│        │  │   │
│  │  │  └──────────┘  └──────────┘  └──────────┘        │  │   │
│  │  │                                                      │  │   │
│  │  │  Modules: Auth, Users, Roles, Inventory,            │  │   │
│  │  │           Production, HRMS, Vendor, Customer, etc.   │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  │                                                           │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │            Utility Layer                           │  │   │
│  │  │  - Database Connection Pool                        │  │   │
│  │  │  - HTTP Response/Error Handlers                     │  │   │
│  │  │  - Email Services                                   │  │   │
│  │  │  - Date/Time Utilities                             │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ SQL Queries
                              │ (Connection Pool)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        DATA LAYER                                │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                  MySQL Database                            │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │   │
│  │  │   Master     │  │ Transaction  │  │  Reference   │  │   │
│  │  │   Tables     │  │   Tables     │  │   Tables     │  │   │
│  │  │              │  │              │  │              │  │   │
│  │  │ - Users      │  │ - Orders     │  │ - Roles      │  │   │
│  │  │ - Items      │  │ - Invoices   │  │ - Locations  │  │   │
│  │  │ - Vendors    │  │ - Payments   │  │ - Entities   │  │   │
│  │  │ - Customers  │  │ - Inventory  │  │ - Rights     │  │   │
│  │  │ - Employees  │  │ - Production │  │              │  │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### Architecture Components:

1. **Client Layer (Frontend)**:
   - React-based Single Page Application (SPA)
   - Component-based architecture with reusable UI components
   - Redux for global state management
   - React Router for client-side routing
   - Axios for API communication with interceptors for authentication

2. **Application Layer (Backend)**:
   - RESTful API architecture
   - Modular controller structure (Handler → Service → SQL)
   - Middleware-based authentication and authorization
   - Role-based access control (RBAC)
   - Connection pooling for database efficiency

3. **Data Layer**:
   - MySQL relational database
   - Normalized database schema
   - Foreign key constraints for data integrity
   - Transaction support for data consistency

### Key Design Patterns:
- **MVC (Model-View-Controller)**: Separation of concerns between data, business logic, and presentation
- **Repository Pattern**: Service layer abstracts database operations
- **Middleware Pattern**: Authentication and authorization handled through middleware
- **Component Pattern**: Reusable React components for UI consistency

---

**Note:** This synopsis document should be filled with actual student details, PRN numbers, email addresses, mobile numbers, panel information, and signatures before submission.
