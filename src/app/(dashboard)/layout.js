import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";

// The menus around every dashboard page. The brackets in the folder name
// "(dashboard)" keep it out of the web address, so /users is still /users.
export default function DashboardLayout({ children }) {
  return (
    <div className="flex flex-1 flex-col gap-5 px-4 py-4 desk:px-6 desk:py-5">
      <Header />
      <div className="flex flex-1 flex-col gap-5 lg:flex-row">
        <Sidebar />
        <main className="flex min-w-0 flex-1 flex-col gap-4">{children}</main>
      </div>
    </div>
  );
}
