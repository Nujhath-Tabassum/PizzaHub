import Link from "next/link";
import { ShoppingBag, Store, Mail } from "lucide-react";

const contactOptions = [
  {
    icon: ShoppingBag,
    title: "Order Support",
    description:
      "Need help with an order? Visit your customer dashboard to view your orders and track their progress.",
    link: "/dashboard",
    linkText: "View My Orders",
  },
  {
    icon: Store,
    title: "Vendor Support",
    description:
      "Are you a restaurant vendor? Manage your menu items, customer orders, and subscription from your dashboard.",
    link: "/vendor/dashboard",
    linkText: "Vendor Dashboard",
  },
];

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#fffaf5] transition-colors dark:bg-[#170908]">
      {/* Hero */}
      <section className="border-b border-orange-100 bg-white px-6 py-14 text-center dark:border-[#422522] dark:bg-[#231412]">
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-[#a51d26] dark:text-[#ed7772]">
          We&apos;re here to help
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-[#faf0e8] md:text-4xl">
          Contact Us
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600 dark:text-[#c4b5ae]">
          Have questions or need assistance? We&apos;re here to make your
          PizzaHub experience easier.
        </p>
      </section>

      {/* Contact Content */}
      <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#a51d26] dark:text-[#ed7772]">
              Get in Touch
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900 dark:text-[#faf0e8]">
              How can we help you?
            </h2>

            <p className="mt-5 leading-8 text-gray-600 dark:text-[#c4b5ae]">
              Whether you&apos;re ordering your favorite pizza or managing
              a restaurant, PizzaHub provides convenient tools to help
              you manage your activities.
            </p>

            <p className="mt-4 leading-8 text-gray-600 dark:text-[#c4b5ae]">
              Choose the appropriate section below to access your
              dashboard and get assistance with your activities.
            </p>
          </div>

          <div className="flex min-h-[300px] items-center justify-center rounded-2xl bg-orange-100/70 p-10 dark:bg-[#32201c]">
            <div className="text-center">
              <Mail size={64} className="mx-auto text-[#a51d26] dark:text-[#ed7772]" />

              <h3 className="mt-5 text-2xl font-bold text-gray-900 dark:text-[#faf0e8]">
                We&apos;re Happy to Help
              </h3>

              <p className="mt-2 text-gray-600 dark:text-[#c4b5ae]">
                Your experience matters to us.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Options */}
      <section className="bg-white px-6 py-16 dark:bg-[#231412]">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-[#a51d26] dark:text-[#ed7772]">
              Support
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900 dark:text-[#faf0e8]">
              How Can We Assist You?
            </h2>
          </div>

          <div className="mt-12 grid gap-7 md:grid-cols-2">
            {contactOptions.map((option) => {
              const Icon = option.icon;

              return (
                <div
                  key={option.title}
                  className="rounded-xl border border-orange-100 bg-[#fffaf5] p-7 dark:border-[#422522] dark:bg-[#1e100e]"
                >
                  <Icon size={30} className="text-[#a51d26] dark:text-[#ed7772]" />

                  <h3 className="mt-5 text-lg font-bold text-gray-900 dark:text-[#faf0e8]">
                    {option.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-[#c4b5ae]">
                    {option.description}
                  </p>

                  <Link
                    href={option.link}
                    className="mt-6 inline-flex rounded-lg bg-[#a51d26] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#861820]"
                  >
                    {option.linkText}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}