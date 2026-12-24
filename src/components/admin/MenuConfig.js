import {
  BankOutlined,
  BarChartOutlined,
  BookOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  DashboardOutlined,
  DollarOutlined,
  FileDoneOutlined,
  HomeOutlined,
  MobileOutlined,
  ReadOutlined,
  SettingOutlined,
  TeamOutlined,
  UserOutlined,
  VideoCameraOutlined,
} from "@ant-design/icons";

/*
 * `api`   = the API path the page needs; the entry is hidden when the user may not read it
 *           (with `write: true`: may not change it). See src/lib/access.js.
 * `courseApp` = only for institutes connected to an external course app.
 * `marksAttendance` = only for staff who mark their own attendance.
 */

export const superAdminNav = [
    { key: "home", label: "Home", href: "/admin", icon: <HomeOutlined /> },
    { key: "dashboard", label: "Dashboard", href: "/admin/dashboard", icon: <DashboardOutlined /> },
    { key: "institutes", label: "Schools & Coaching", href: "/admin/institutes", icon: <BankOutlined /> },
];

/* Schools and coachings have the same pages. */
export const instituteNav = [
  { key: "home", label: "Home", href: "/admin", api: "dashboard", icon: <HomeOutlined /> },
  { key: "dashboard", label: "Dashboard", href: "/admin/dashboard", api: "dashboard", icon: <DashboardOutlined /> },
  { key: "my-attendance", label: "My Attendance", href: "/admin/my-attendance", marksAttendance: true, icon: <CheckCircleOutlined /> },

  {
    key: "leads",
    label: "Leads",
    icon: <UserOutlined />,
    children: [
      { key: "setup", label: "Setup", href: "/admin/leads/setup", api: "lead-setup", write: true },
      { key: "enquiries", label: "Enquiry", href: "/admin/leads/enquiries", api: "enquiries" },
    ],
  },




  {
    key: "students",
    label: "Students",
    icon: <UserOutlined />,
    children: [
      { key: "students-all", label: "All Students", href: "/admin/students", api: "students" },
    ],
  },

  {
    key: "fees",
    label: "Fees",
    icon: <DollarOutlined />,
    children: [
      { key: "fee-structure", label: "Setup", href: "/admin/fees/fees-structure", api: "fees", write: true },
      { key: "fee-assign", label: "Assign", href: "/admin/fees/assign", api: "fees", write: true },
      { key: "fee-collection", label: "Update", href: "/admin/fees/collection", api: "fees" },
      { key: "payments-pending", label: "Pending Payments", href: "/admin/fees/pending-payments", api: "fees" },
      { key: "payments-refund", label: "Refund", href: "/admin/fees/refund", api: "fees" },
      { key: "payments-concession", label: "Concession", href: "/admin/fees/concession", api: "fees" },
    ],
  },


  {
    key: "staff",
    label: "Staff",
    icon: <TeamOutlined />,
    children: [
      { key: "staff-list", label: "Teachers & Staff", href: "/admin/staff", api: "staff" },
      { key: "role-manage", label: "Roles", href: "/admin/users/role-manage", api: "settings/roles", write: true },
      { key: "check-ins", label: "Check-ins", href: "/admin/staff/check-ins", api: "staff-check-ins" },
      { key: "attendance-mark", label: "Attendance", href: "/admin/users/attendance", api: "teacher-attendance" },
    ],
  },

  {
    key: "classes",
    label: "Classes",
    icon: <BookOutlined />,   // ✅ UPDATED
    children: [
      { key: "setup", label: "Setup", href: "/admin/classes/setup", api: "classes", write: true },
      { key: "batches", label: "Batches", href: "/admin/classes/batches", api: "batches" },
      { key: "schedule", label: "Schedule", href: "/admin/classes/schedule", api: "class-routines" },
      { key: "attendance", label: "Attendance", href: "/admin/classes/attendance", api: "class-routines/mark-attendance", write: true },
      { key: "time-table", label: "Time Table", href: "/admin/classes/time-table", api: "class-routines" },
      { key: "batch-deletation", label: "Batch Deletion", href: "/admin/classes/batch-deletation", api: "batches", write: true },
    ],
  },


  {
    key: "exam",
    label: "Exam",
    icon: <FileDoneOutlined />,   // ✅ UPDATED
    children: [
      { key: "setup", label: "Setup", href: "/admin/exam/setup", api: "exams", write: true },
      { key: "schedule", label: "Schedule", href: "/admin/exam/schedule", api: "exams" },
      { key: "attendance", label: "Attendance", href: "/admin/exam/exam-attendance", api: "exams/mark-attendance", write: true },
      // Marks: hidden until marks can be saved (the API has no endpoint for them yet).
      // { key: "marks", label: "Marks", href: "/admin/exam/exam-marks" },
      { key: "exam-dashboard", label: "Exam-Dashboard", href: "/admin/exam/exam-dashboard", api: "exams" },
    ],
  },

  // {
  //   key: "transport",
  //   label: "Transport",
  //   icon: <CarOutlined />,
  //   children: [
  //     { key: "routes", label: "Routes", href: "/admin/transport/routes" },
  //     { key: "vehicles", label: "Vehicles", href: "/admin/transport/vehicles" },
  //     { key: "assign", label: "Student Transport", href: "/admin/transport/assign" },
  //   ],
  // },

  {
    key: "live-class",
    label: "Live Classes",
    icon: <VideoCameraOutlined />,   // ✅ UPDATED
    children: [
      { key: "setup", label: "Settings", href: "/admin/live-class/setting", api: "live-class/settings" },
      { key: "zoom", label: "Zoom", href: "/admin/live-class/zoom", api: "live-class/zoom-classes" },
    ],
  },

  {
    key: "content-library",
    label: "Content Library",
    icon: <ReadOutlined />,   // ✅ UPDATED
    children: [
      { key: "setting", label: "Settings", href: "/admin/content-library/setting", api: "settings/content", write: true },
      { key: "study-materials", label: "Study Materials", href: "/admin/content-library/study-materials", api: "admin/study-materials" },
      { key: "file-manager", label: "File Manager", href: "/admin/content-library/file-manager", api: "admin/resources" },
    ],
  },

  { key: "course-app", label: "Course App", href: "/admin/course-app", api: "course-app", courseApp: true, icon: <MobileOutlined /> },

  { key: "assignments", label: "Assignments", href: "/admin/assignments", api: "assignments", icon: <FileDoneOutlined /> }, // ✅ UPDATED
  {
    key: "assets",
    label: "Assets",
    icon: <HomeOutlined />,   // ✅ UPDATED
    children: [
      { key: "setup-location", label: "Location", href: "/admin/assets/location", api: "asset-locations" },
      { key: "setup", label: "Assets Inventory", href: "/admin/assets/setup", api: "assets" },
      { key: "supplier-master", label: "Supplier Master", href: "/admin/assets/supplier-master", api: "supplier-master" },
      { key: "purchase-assets", label: "Purchase Assets", href: "/admin/assets/purchase-assets", api: "purchase-assets" },
      { key: "assets-assignment", label: "Assets Assignment", href: "/admin/assets/assets-assignment", api: "asset-assignments" },
    ],
  },
  {
    key: "finance",
    label: "Income/Expense",
    icon: <DollarOutlined />,
    children: [
      { key: "setup", label: "Setup", href: "/admin/finance/setup", api: "finance" },
      { key: "manage-expense", label: "Manage Expense", href: "/admin/finance/manage-expense", api: "finance" },
      { key: "manage-income", label: "Manage Income", href: "/admin/finance/manage-income", api: "finance" },
    ],
  },
  {
    key: "payroll",
    label: "Payroll",
    icon: <DollarOutlined />,   // ✅ UPDATED
    children: [
      { key: "monthly-template", label: "Monthly Template", href: "/admin/payroll/monthly-template", api: "payroll" },
      { key: "hourly-template", label: "Hourly Template", href: "/admin/payroll/hourly-template", api: "payroll" },
      { key: "salary-manage", label: "Manage Salary", href: "/admin/payroll/salary-manage", api: "payroll" },
      { key: "make-payment", label: "Salary Payment", href: "/admin/payroll/make-payment", api: "payroll" },
    ],
  },

  {
    key: "inventory",
    label: "Inventory",
    icon: <HomeOutlined />,   // ✅ UPDATED
    children: [
      { key: "items", label: "Items", href: "/admin/inventory/items", api: "inventory" },
      { key: "suppliers", label: "Suppliers", href: "/admin/inventory/suppliers", api: "inventory" },
      { key: "purchase", label: "Purchases", href: "/admin/inventory/purchase", api: "inventory" },
      { key: "sale-allocation", label: "Sale/Allocation", href: "/admin/inventory/sale-allocation", api: "inventory" },
    ],
  },

  {
    key: "leave",
    label: "Leave",
    icon: <CalendarOutlined />,   // ✅ UPDATED
    children: [
      { key: "leave-category", label: "Leave Category", href: "/admin/leave/leave-category", api: "leave" },
      { key: "leave-permission", label: "Leave Permission", href: "/admin/leave/leave-permission", api: "staff-leaves" },
    ],
  },


  { key: "reports", label: "Reports", href: "/admin/reports", api: "reports", icon: <BarChartOutlined /> }, // ✅ UPDATED

  {
    key: "settings",
    label: "Settings",
    icon: <SettingOutlined />,
    children: [
      { key: "messages", label: "Email & WhatsApp", href: "/admin/settings/messages", api: "message-channels" },
      { key: "staff-attendance", label: "Staff Attendance", href: "/admin/settings/attendance", api: "attendance-settings" },
    ],
  },
];
