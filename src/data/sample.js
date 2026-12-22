// All made-up data for the screens lives in this one file.
// When the API is connected, replace these with real responses.
// The field names are placeholders: the real response shapes are not known yet.

export const admin = { name: "Admin" };

export const stats = {
  transactionVolume: 8400000,
  totalUsers: 2480,
  transactions: 1126,
  openTickets: 17,
};

export const dailyVolume = [
  { day: "Mon", amount: 810000 },
  { day: "Tue", amount: 1120000 },
  { day: "Wed", amount: 970000 },
  { day: "Thu", amount: 1400000 },
  { day: "Fri", amount: 1260000 },
  { day: "Sat", amount: 1800000 },
  { day: "Sun", amount: 1490000 },
];

export const transactions = [
  { id: "TXN-1042", customer: "Ada O.", amount: 12500, status: "Successful" },
  { id: "TXN-1041", customer: "Tunde B.", amount: 4200, status: "Pending" },
  { id: "TXN-1040", customer: "Musa K.", amount: 8000, status: "Failed" },
  { id: "TXN-1039", customer: "Femi D.", amount: 15750, status: "Successful" },
  { id: "TXN-1038", customer: "Ngozi E.", amount: 2300, status: "Successful" },
  { id: "TXN-1037", customer: "Ada O.", amount: 6900, status: "Pending" },
];

export const users = [
  { id: "1", name: "Ada O.", email: "ada@example.com", status: "Active" },
  { id: "2", name: "Tunde B.", email: "tunde@example.com", status: "Active" },
  { id: "3", name: "Musa K.", email: "musa@example.com", status: "Suspended" },
  { id: "4", name: "Femi D.", email: "femi@example.com", status: "Active" },
  { id: "5", name: "Ngozi E.", email: "ngozi@example.com", status: "Active" },
];

export const tickets = [
  { id: "T-301", subject: "Payment not reflecting", customer: "Ada O.", status: "Open" },
  { id: "T-300", subject: "Cannot reset password", customer: "Musa K.", status: "In progress" },
  { id: "T-299", subject: "Wrong delivery address", customer: "Femi D.", status: "Open" },
  { id: "T-298", subject: "Refund request", customer: "Ngozi E.", status: "Resolved" },
];

export const settings = {
  platformName: "Blink",
  supportEmail: "support@example.com",
  transactionFee: 1.5,
  maintenanceMode: false,
};
