"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { authClient } from "@/lib/auth-client";

import {
  Menu,
  LayoutDashboard,
  UserRound,
  LogOut,
  ChevronDown,
  LoaderCircle,
  ShoppingBag,
  Heart,
  Sun,
  Moon,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Browse Menu", href: "/menu" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();
  const { theme, setTheme } = useTheme();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const role = session?.user.role;

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const dashboardLink =
    role === "admin"
      ? "/admin/dashboard"
      : role === "vendor"
        ? "/vendor/dashboard"
        : "/customer/dashboard";

  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      const result = await authClient.signOut();

      if (result.error) {
        throw new Error(result.error.message || "Logout failed.");
      }

      setMobileOpen(false);

      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Logout Error:", error);

      console.error(
        error instanceof Error
          ? error.message
          : "Unable to sign out. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#eadfd4] bg-[#fffaf3]/95 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-[#171313]/95">
      <nav className="mx-auto flex min-h-[68px] max-w-7xl items-center justify-between px-5 lg:px-8">
        {/* Logo */}
        <Link href="/" className="shrink-0">
          <Image
            src="/images/logo/pizzahub-logo.png"
            alt="PizzaHub"
            width={190}
            height={70}
            priority
            className="h-auto w-[135px] sm:w-[150px]"
          />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.name}
                href={link.href}
                className={`rounded-full px-5 py-2.5 text-[14px] font-semibold transition-all ${
                  active
                    ? "bg-[#f9e8df] text-[#a51d26] dark:bg-[#54252a] dark:text-[#ffb4b4]"
                    : "text-[#574943] hover:bg-[#f7eee5] hover:text-[#a51d26] dark:text-gray-300 dark:hover:bg-white/10 dark:hover:text-red-300"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-5 lg:flex">
          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title="Toggle theme"
            className="rounded-full border border-[#eadfd4] bg-white p-2.5 text-[#a51d26] transition hover:bg-[#f9e8df] dark:border-white/10 dark:bg-[#292020] dark:text-yellow-300 dark:hover:bg-white/10"
          >
            {mounted && theme === "dark" ? (
              <Sun size={19} />
            ) : (
              <Moon size={19} />
            )}
          </button>

          {!isPending &&
            (session ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      className="flex items-center gap-3 rounded-full border border-[#eadfd4] bg-white px-3 py-2 transition hover:border-[#c68b75] hover:shadow-sm dark:border-white/10 dark:bg-[#292020]"
                    />
                  }
                >
                  <Avatar className="h-9 w-9 border border-[#f0dfd5]">
                    <AvatarImage src={session.user.image || ""} />
                    <AvatarFallback className="bg-[#f9e8df] text-sm font-semibold text-[#a51d26] dark:bg-[#54252a] dark:text-red-200">
                      {session.user.name?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  <span className="max-w-[110px] truncate text-sm font-semibold text-[#40332e] dark:text-gray-200">
                    {session.user.name}
                  </span>

                  <ChevronDown className="h-4 w-4 text-[#806c63] dark:text-gray-400" />
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  align="end"
                  className="w-56 border-[#eadfd4] bg-[#fffaf3] p-2 dark:border-white/10 dark:bg-[#211a1a] dark:text-gray-200"
                >
                  <DropdownMenuLabel className="px-3 py-2">
                    <p className="font-semibold text-[#40332e] dark:text-gray-100">
                      {session.user.name}
                    </p>

                    <p className="truncate text-xs font-normal text-[#88766d] dark:text-gray-400">
                      {session.user.email}
                    </p>
                  </DropdownMenuLabel>

                  <DropdownMenuSeparator className="dark:bg-white/10" />

                  <DropdownMenuItem
                    render={<Link href={dashboardLink} />}
                    className="cursor-pointer rounded-lg py-2.5 dark:focus:bg-white/10"
                  >
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </DropdownMenuItem>

                  {role === "customer" && (
                    <>
                      <DropdownMenuItem
                        render={<Link href="/customer/orders" />}
                        className="cursor-pointer rounded-lg py-2.5 dark:focus:bg-white/10"
                      >
                        <ShoppingBag className="mr-2 h-4 w-4" />
                        My Orders
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        render={<Link href="/customer/wishlist" />}
                        className="cursor-pointer rounded-lg py-2.5 dark:focus:bg-white/10"
                      >
                        <Heart className="mr-2 h-4 w-4" />
                        My Wishlist
                      </DropdownMenuItem>
                    </>
                  )}

                  <DropdownMenuItem
                    render={<Link href="/profile-settings" />}
                    className="cursor-pointer rounded-lg py-2.5 dark:focus:bg-white/10"
                  >
                    <UserRound className="mr-2 h-4 w-4" />
                    Profile Settings
                  </DropdownMenuItem>

                  <DropdownMenuSeparator className="dark:bg-white/10" />

                  <DropdownMenuItem
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="cursor-pointer rounded-lg py-2.5 text-red-600 focus:text-red-600 dark:focus:bg-white/10"
                  >
                    {loggingOut ? (
                      <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <LogOut className="mr-2 h-4 w-4" />
                    )}

                    {loggingOut ? "Signing out..." : "Sign Out"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-semibold text-[#574943] transition hover:text-[#a51d26] dark:text-gray-300 dark:hover:text-red-300"
                >
                  Sign In
                </Link>

                <Link
                  href="/signup"
                  className="rounded-full bg-[#a51d26] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#851820] hover:shadow-md"
                >
                  Get Started
                </Link>
              </>
            ))}
        </div>

        {/* Mobile Navigation */}
        <div className="lg:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <button
                  type="button"
                  aria-label="Open navigation menu"
                  className="rounded-xl border border-[#eadfd4] bg-white p-2.5 text-[#a51d26] transition hover:bg-[#f9e8df] dark:border-white/10 dark:bg-[#292020] dark:text-red-300 dark:hover:bg-white/10"
                />
              }
            >
              <Menu size={22} />
            </SheetTrigger>

            <SheetContent className="w-[300px] border-[#eadfd4] bg-[#fffaf3] dark:border-white/10 dark:bg-[#211a1a]">
              <div className="mb-8 mt-6">
                <Image
                  src="/images/logo/pizzahub-logo.png"
                  alt="PizzaHub"
                  width={180}
                  height={65}
                  className="h-auto w-36"
                />
              </div>

              {/* Mobile Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                className="mb-5 flex w-full items-center gap-3 rounded-xl border border-[#eadfd4] px-4 py-3 text-sm font-semibold text-[#574943] dark:border-white/10 dark:text-gray-200"
              >
                {mounted && theme === "dark" ? (
                  <Sun size={18} />
                ) : (
                  <Moon size={18} />
                )}

                Switch to {mounted && theme === "dark" ? "Light" : "Dark"} Mode
              </button>

              <div className="flex flex-col gap-2">
                {/* Public Links */}
                {navLinks.map((link) => {
                  const active =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);

                  return (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`rounded-xl px-4 py-3 text-sm font-semibold ${
                        active
                          ? "bg-[#f9e8df] text-[#a51d26] dark:bg-[#54252a] dark:text-red-200"
                          : "text-[#574943] hover:bg-[#f7eee5] dark:text-gray-300 dark:hover:bg-white/10"
                      }`}
                    >
                      {link.name}
                    </Link>
                  );
                })}

                <div className="my-3 border-t border-[#eadfd4] dark:border-white/10" />

                {session ? (
                  <>
                    <Link
                      href={dashboardLink}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#574943] hover:bg-[#f7eee5] dark:text-gray-300 dark:hover:bg-white/10"
                    >
                      <LayoutDashboard size={18} />
                      Dashboard
                    </Link>

                    {role === "customer" && (
                      <>
                        <Link
                          href="/customer/orders"
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#574943] hover:bg-[#f7eee5] dark:text-gray-300 dark:hover:bg-white/10"
                        >
                          <ShoppingBag size={18} />
                          My Orders
                        </Link>

                        <Link
                          href="/customer/wishlist"
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                            pathname.startsWith("/customer/wishlist")
                              ? "bg-[#f9e8df] text-[#a51d26] dark:bg-[#54252a] dark:text-red-200"
                              : "text-[#574943] hover:bg-[#f7eee5] dark:text-gray-300 dark:hover:bg-white/10"
                          }`}
                        >
                          <Heart size={18} />
                          My Wishlist
                        </Link>
                      </>
                    )}

                    <Link
                      href="/profile-settings"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#574943] hover:bg-[#f7eee5] dark:text-gray-300 dark:hover:bg-white/10"
                    >
                      <UserRound size={18} />
                      Profile Settings
                    </Link>

                    <button
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-950/30"
                    >
                      {loggingOut ? (
                        <LoaderCircle size={18} className="animate-spin" />
                      ) : (
                        <LogOut size={18} />
                      )}

                      {loggingOut ? "Signing out..." : "Sign Out"}
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-4 py-3 text-sm font-semibold text-[#574943] dark:text-gray-300"
                    >
                      Sign In
                    </Link>

                    <Link
                      href="/signup"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl bg-[#a51d26] px-4 py-3 text-center text-sm font-semibold text-white"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}