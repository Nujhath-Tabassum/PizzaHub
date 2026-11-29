"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LoaderCircle,
  Save,
  UserRound,
  Mail,
  ShieldCheck,
  Store,
  Settings,
  CheckCircle2,
  AlertCircle,
  Pencil,
  LockKeyhole,
  ArrowLeft,
} from "lucide-react";

import { authClient, useSession } from "@/lib/auth-client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ProfileSettingsPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const user = session?.user;

  const [name, setName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (user) {
      setName(user.name || "");
    }
  }, [user]);

  useEffect(() => {
    if (!isPending && !user) {
      router.replace("/login");
    }
  }, [isPending, user, router]);

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    if (trimmedName === user?.name) {
      setErrorMessage("No changes have been made.");
      return;
    }

    setIsSaving(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const result = await authClient.updateUser({
        name: trimmedName,
      });

      if (result.error) {
        throw new Error(result.error.message || "Unable to update profile.");
      }

      setName(trimmedName);
      setSuccessMessage("Your profile has been updated successfully.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setName(user?.name || "");
    setSuccessMessage("");
    setErrorMessage("");
  };

  if (isPending || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fffaf5] dark:bg-[#170908]">
        <LoaderCircle className="h-8 w-8 animate-spin text-red-600" />
      </div>
    );
  }

  const role = String(user.role || "customer");

  const initials =
    user.name
      ?.split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  const hasChanges = name.trim() !== (user.name || "");

  return (
    <main className="min-h-screen bg-[#fffaf5] px-4 py-8 text-[#29201d] dark:bg-[#170908] dark:text-[#faf0e8] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Page Heading */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-950/50 dark:text-red-400">
              <Settings className="h-6 w-6" />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#3b1717] dark:text-[#fff0e8] sm:text-3xl">
                Profile Settings
              </h1>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Manage your personal information and account preferences.
              </p>
            </div>
          </div>
        </div>

        {/* Profile Banner */}
        <div className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-[#591b1b] via-[#8b2525] to-[#c63c2e] p-6 text-white shadow-lg sm:p-8">
          <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
          <div className="absolute -bottom-28 right-36 h-64 w-64 rounded-full border-[35px] border-white/5" />

          <div className="relative flex flex-col items-center gap-5 sm:flex-row">
            <Avatar className="h-24 w-24 border-4 border-white/30 shadow-xl">
              <AvatarImage
                src={user.image || undefined}
                alt={user.name || "Profile"}
              />
              <AvatarFallback className="bg-orange-100 text-2xl font-bold text-red-700">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div className="text-center sm:text-left">
              <p className="mb-1 text-sm font-medium text-orange-100">
                Welcome to PizzaHub
              </p>

              <h2 className="text-2xl font-bold sm:text-3xl">
                {user.name}
              </h2>

              <p className="mt-1 text-sm text-white/75">{user.email}</p>

              <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-xs font-semibold capitalize">
                <ShieldCheck className="h-4 w-4" />
                {role} Account
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Personal Information */}
          <div className="lg:col-span-2">
            <Card className="overflow-hidden rounded-2xl border-orange-100 bg-white shadow-sm dark:border-[#482323] dark:bg-[#241311]">
              <CardHeader className="border-b border-orange-100 bg-white px-6 py-5 dark:border-[#482323] dark:bg-[#241311]">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400">
                    <UserRound className="h-5 w-5" />
                  </div>

                  <div>
                    <CardTitle className="text-lg text-[#3b1717] dark:text-[#fff0e8]">
                      Personal Information
                    </CardTitle>
                    <CardDescription className="mt-1 dark:text-gray-400">
                      Update your personal details below.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="bg-white p-6 dark:bg-[#241311] sm:p-8">
                <form onSubmit={handleUpdate} className="space-y-6">
                  {/* Full Name */}
                  <div className="space-y-2">
                    <Label
                      htmlFor="name"
                      className="font-semibold text-gray-700 dark:text-gray-200"
                    >
                      Full Name
                    </Label>

                    <div className="relative">
                      <UserRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                      <Input
                        id="name"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          setSuccessMessage("");
                          setErrorMessage("");
                        }}
                        placeholder="Enter your full name"
                        className="h-12 rounded-xl border-gray-200 bg-white pl-11 text-gray-900 transition placeholder:text-gray-400 focus-visible:border-red-400 focus-visible:ring-red-100 dark:border-[#593333] dark:bg-[#170908] dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus-visible:border-red-500 dark:focus-visible:ring-red-950"
                        required
                      />
                    </div>

                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      This name will be displayed on your PizzaHub account.
                    </p>
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <Label
                      htmlFor="email"
                      className="font-semibold text-gray-700 dark:text-gray-200"
                    >
                      Email Address
                    </Label>

                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                      <Input
                        id="email"
                        value={user.email}
                        readOnly
                        className="h-12 rounded-xl border-gray-200 bg-gray-50 pl-11 text-gray-500 dark:border-[#593333] dark:bg-[#170908] dark:text-gray-400"
                      />

                      <LockKeyhole className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    </div>

                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      Your registered email address cannot be changed here.
                    </p>
                  </div>

                  {/* Feedback Messages */}
                  {successMessage && (
                    <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-400">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                      <p>{successMessage}</p>
                    </div>
                  )}

                  {errorMessage && (
                    <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                      <p>{errorMessage}</p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 dark:border-[#482323] sm:flex-row sm:justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancel}
                      disabled={
                        isSaving ||
                        (!hasChanges && !successMessage && !errorMessage)
                      }
                      className="h-11 rounded-xl border-gray-200 bg-white px-6 text-gray-700 hover:bg-gray-50 dark:border-[#593333] dark:bg-[#241311] dark:text-gray-200 dark:hover:bg-[#351b18]"
                    >
                      Cancel
                    </Button>

                    <Button
                      type="submit"
                      disabled={isSaving || !hasChanges}
                      className="h-11 rounded-xl bg-red-600 px-6 text-white shadow-sm transition hover:bg-red-700 disabled:opacity-50"
                    >
                      {isSaving ? (
                        <>
                          <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                          Saving Changes...
                        </>
                      ) : (
                        <>
                          <Save className="mr-2 h-4 w-4" />
                          Save Changes
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Account Information */}
          <div className="space-y-6">
            <Card className="rounded-2xl border-orange-100 bg-white shadow-sm dark:border-[#482323] dark:bg-[#241311]">
              <CardHeader className="border-b border-orange-100 px-5 py-5 dark:border-[#482323]">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400">
                    <ShieldCheck className="h-5 w-5" />
                  </div>

                  <div>
                    <CardTitle className="text-base text-[#3b1717] dark:text-[#fff0e8]">
                      Account Information
                    </CardTitle>
                    <CardDescription className="text-xs dark:text-gray-400">
                      Your account details
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-5 p-5">
                {/* Account Type */}
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Account Type
                  </p>

                  <div className="flex items-center gap-3 rounded-xl bg-orange-50/70 p-3 dark:bg-[#351b18]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-red-600 shadow-sm dark:bg-[#482323] dark:text-red-400">
                      <ShieldCheck className="h-5 w-5" />
                    </div>

                    <div>
                      <p className="text-sm font-semibold capitalize text-[#3b1717] dark:text-[#fff0e8]">
                        {role}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Registered account
                      </p>
                    </div>
                  </div>
                </div>

                {/* Business Name */}
                {role === "vendor" && user.businessName && (
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Business Name
                    </p>

                    <div className="flex items-center gap-3 rounded-xl border border-gray-100 p-3 dark:border-[#482323]">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400">
                        <Store className="h-5 w-5" />
                      </div>

                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold text-[#3b1717] dark:text-[#fff0e8]">
                          {user.businessName}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Your registered business
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Email Verification */}
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Email Address
                  </p>

                  <div className="flex items-center gap-3 rounded-xl border border-gray-100 p-3 dark:border-[#482323]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400">
                      <Mail className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#3b1717] dark:text-[#fff0e8]">
                        Registered Email
                      </p>
                      <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                        {user.email}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Helpful Information */}
            <div className="rounded-2xl border border-orange-100 bg-gradient-to-br from-orange-50 to-red-50 p-5 dark:border-[#482323] dark:from-[#351b18] dark:to-[#291411]">
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-red-600 shadow-sm dark:bg-[#482323] dark:text-red-400">
                  <Pencil className="h-4 w-4" />
                </div>

                <h3 className="font-semibold text-[#3b1717] dark:text-[#fff0e8]">
                  Keep Your Profile Updated
                </h3>
              </div>

              <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                Make sure your profile information is accurate so you can enjoy
                a smooth experience with PizzaHub.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <p className="mt-8 text-center text-xs text-gray-400 dark:text-gray-500">
          PizzaHub Account Settings
        </p>
      </div>
    </main>
  );
}