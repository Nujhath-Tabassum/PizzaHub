"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Pizza,
  Receipt,
  Home,
  LogOut,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const menuItems = [
  {
    name: "Overview",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Manage Users",
    href: "/admin/users",
    icon: Users,
  },
  {
    name: "Manage Menu Items",
    href: "/admin/menu-items",
    icon: Pizza,
  },
  {
    name: "Transactions",
    href: "/admin/transactions",
    icon: Receipt,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  };

  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-[#f0e2dc] bg-white px-5 py-7 transition-colors dark:border-[#ffffff1f] dark:bg-[#231412]">
      <Link href="/admin/dashboard" className="mb-10 flex items-center gap-3">
        <div className="relative h-11 w-11 shrink-0">
          <Image
            src="/images/logo/pizzahub-icon.jpeg"
            alt="PizzaHub Logo"
            fill
            className="rounded-xl object-contain"
            priority
          />
        </div>

        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-[#faf0e8]">
            PizzaHub
          </h1>
          <p className="text-xs text-gray-500 dark:text-[#b0a19a]">
            Admin Panel
          </p>
        </div>
      </Link>

      <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-[#b0a19a]">
        Administration
      </p>

      <nav className="flex flex-col gap-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? "bg-[#a51d26] text-white shadow-sm"
                  : "text-gray-600 hover:bg-[#fff1f0] hover:text-[#a51d26] dark:text-[#d6c5bd] dark:hover:bg-[#402624] dark:hover:text-[#ffaaa5]"
              }`}
            >
              <Icon size={19} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto">
        <Link
          href="/"
          className="mb-2 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-600 transition hover:bg-[#fff1f0] hover:text-[#a51d26] dark:text-[#d6c5bd] dark:hover:bg-[#402624] dark:hover:text-[#ffaaa5]"
        >
          <Home size={19} />
          Back to Home
        </Link>

        <div className="mb-4 rounded-xl bg-[#fff1f0] p-4 dark:bg-[#402624]">
          <p className="text-sm font-semibold text-[#a51d26] dark:text-[#ffaaa5]">
            PizzaHub Admin
          </p>
          <p className="mt-1 text-xs leading-5 text-gray-600 dark:text-[#d6c5bd]">
            Manage your platform from one place.
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
        >
          <LogOut size={19} />
          Logout
        </button>
      </div>
    </aside>
  );
}