"use client";

import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";
import {
  Users,
  Search,
  LoaderCircle,
  UserRound,
  Store,
  ShieldCheck,
  RefreshCw,
  Ban,
  CheckCircle,
} from "lucide-react";
import { toast } from "react-toastify";

interface User {
  _id: string;
  name?: string;
  email: string;
  role: "customer" | "vendor" | "admin";
  image?: string;
  createdAt?: string;
  isBlocked?: boolean;
  subscriptionPlan?: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [updatingUser, setUpdatingUser] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/api/admin/users");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load users.");
      }

      setUsers(data.users || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleBlockToggle = async (user: User) => {
    const nextBlockedStatus = !user.isBlocked;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextBlockedStatus ? "block" : "unblock"
      } ${user.name || user.email}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingUser(user._id);

      const response = await apiRequest(
        `/api/admin/users/${user._id}/block`,
        {
          method: "PATCH",
          body: JSON.stringify({
            isBlocked: nextBlockedStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update user.");
      }

      setUsers((currentUsers) =>
        currentUsers.map((item) =>
          item._id === user._id
            ? { ...item, isBlocked: nextBlockedStatus }
            : item
        )
      );

      toast.success(data.message);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setUpdatingUser(null);
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        (user.name || "").toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase());

      const matchesRole =
        roleFilter === "all" || user.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  const customerCount = users.filter(
    (user) => user.role === "customer"
  ).length;

  const vendorCount = users.filter(
    (user) => user.role === "vendor"
  ).length;

  const adminCount = users.filter(
    (user) => user.role === "admin"
  ).length;

  const blockedCount = users.filter(
    (user) => user.isBlocked
  ).length;

  const getInitials = (name?: string) => {
    if (!name) return "U";

    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  const formatDate = (date?: string) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getRoleStyle = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-purple-100 text-purple-700";
      case "vendor":
        return "bg-orange-100 text-orange-700";
      default:
        return "bg-blue-100 text-blue-700";
    }
  };

  return (
    <main className="min-h-screen bg-[#fffaf5] p-5 text-gray-800 md:p-8 lg:p-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-[#a51d26]">
            Administration
          </p>

          <h1 className="text-3xl font-bold text-gray-900">
            Manage Users
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            View and manage all registered PizzaHub users.
          </p>
        </div>

        <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Users</p>
                <h2 className="mt-2 text-3xl font-bold">{users.length}</h2>
              </div>
              <div className="rounded-xl bg-red-50 p-3 text-[#a51d26]">
                <Users size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Customers</p>
                <h2 className="mt-2 text-3xl font-bold">
                  {customerCount}
                </h2>
              </div>
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <UserRound size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Vendors</p>
                <h2 className="mt-2 text-3xl font-bold">{vendorCount}</h2>
              </div>
              <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                <Store size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Blocked Users</p>
                <h2 className="mt-2 text-3xl font-bold">{blockedCount}</h2>
              </div>
              <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                <Ban size={23} />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm md:p-6">
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                All Users
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {filteredUsers.length} users found
              </p>
            </div>

            <button
              onClick={fetchUsers}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium transition hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          <div className="mb-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#a51d26]"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#a51d26]"
            >
              <option value="all">All Roles</option>
              <option value="customer">Customers</option>
              <option value="vendor">Vendors</option>
              <option value="admin">Admins</option>
            </select>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <LoaderCircle
                size={32}
                className="animate-spin text-[#a51d26]"
              />
            </div>
          ) : error ? (
            <div className="rounded-xl bg-red-50 p-6 text-center">
              <p className="font-medium text-red-700">{error}</p>
              <button
                onClick={fetchUsers}
                className="mt-3 text-sm font-semibold text-[#a51d26] hover:underline"
              >
                Try again
              </button>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-16 text-center">
              <Users
                size={40}
                className="mx-auto mb-3 text-gray-300"
              />
              <h3 className="font-semibold text-gray-700">
                No users found
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Try changing your search or role filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead>
                  <tr className="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-500">
                    <th className="px-4 py-4 font-semibold">User</th>
                    <th className="px-4 py-4 font-semibold">Role</th>
                    <th className="px-4 py-4 font-semibold">
                      Subscription
                    </th>
                    <th className="px-4 py-4 font-semibold">
                      Joined Date
                    </th>
                    <th className="px-4 py-4 font-semibold">Status</th>
                    <th className="px-4 py-4 font-semibold">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((user) => (
                    <tr
                      key={user._id}
                      className="border-b border-gray-50 transition hover:bg-[#fffaf5]"
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          {user.image ? (
                            <img
                              src={user.image}
                              alt={user.name || "User"}
                              className="h-10 w-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-sm font-bold text-[#a51d26]">
                              {getInitials(user.name)}
                            </div>
                          )}

                          <div>
                            <p className="font-semibold text-gray-800">
                              {user.name || "Unnamed User"}
                            </p>
                            <p className="text-xs text-gray-500">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getRoleStyle(user.role)}`}
                        >
                          {user.role}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-sm capitalize text-gray-600">
                        {user.role === "vendor"
                          ? user.subscriptionPlan || "Free"
                          : "—"}
                      </td>

                      <td className="px-4 py-4 text-sm text-gray-600">
                        {formatDate(user.createdAt)}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            user.isBlocked
                              ? "bg-red-100 text-red-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {user.isBlocked ? "Blocked" : "Active"}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        {user.role !== "admin" ? (
                          <button
                            onClick={() => handleBlockToggle(user)}
                            disabled={updatingUser === user._id}
                            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                              user.isBlocked
                                ? "bg-green-50 text-green-700 hover:bg-green-100"
                                : "bg-red-50 text-red-700 hover:bg-red-100"
                            }`}
                          >
                            {updatingUser === user._id ? (
                              <LoaderCircle size={14} className="animate-spin" />
                            ) : user.isBlocked ? (
                              <CheckCircle size={14} />
                            ) : (
                              <Ban size={14} />
                            )}

                            {updatingUser === user._id
                              ? "Updating..."
                              : user.isBlocked
                                ? "Unblock"
                                : "Block"}
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400">
                            Protected
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}