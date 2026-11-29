import Link from "next/link";
import { Pizza, Heart, Users } from "lucide-react";

const values = [
  {
    icon: Pizza,
    title: "Quality Food",
    description:
      "Discover a variety of delicious pizzas offered by restaurants on our platform.",
  },
  {
    icon: Heart,
    title: "Customer First",
    description:
      "We aim to make browsing, ordering, and tracking your favorite food simple.",
  },
  {
    icon: Users,
    title: "Supporting Vendors",
    description:
      "We help restaurant owners manage their menus and connect with customers.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#fffaf5] dark:bg-[#170908]">
      {/* Hero */}
      <section className="border-b border-orange-100 bg-white px-6 py-16 text-center dark:border-[#482323] dark:bg-[#241311]">
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-[#a51d26] dark:text-red-400">
          Get to know us
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-[#faf0e8] md:text-4xl">
          About PizzaHub
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600 dark:text-gray-400">
          Your place to discover great pizzas, explore local restaurants,
          and enjoy a convenient food ordering experience.
        </p>
      </section>

      {/* About Content */}
      <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#a51d26] dark:text-red-400">
              Who We Are
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900 dark:text-[#faf0e8]">
              Bringing pizza lovers and restaurants together.
            </h2>

            <p className="mt-5 leading-8 text-gray-600 dark:text-gray-400">
              PizzaHub is an online pizza ordering platform designed to
              make finding and ordering pizza easier. Customers can explore
              restaurant menus, discover different pizzas, place orders,
              and follow their order progress.
            </p>

            <p className="mt-4 leading-8 text-gray-600 dark:text-gray-400">
              Our platform also gives restaurant vendors the tools to
              manage their menus and customer orders, creating a convenient
              experience for everyone.
            </p>

            <Link
              href="/menu"
              className="mt-7 inline-flex rounded-lg bg-[#a51d26] px-6 py-3 font-semibold text-white transition hover:bg-[#861820]"
            >
              Explore Our Menu
            </Link>
          </div>

          <div className="flex min-h-[300px] items-center justify-center rounded-2xl bg-orange-100/70 p-10 dark:bg-[#321a17]">
            <div className="text-center">
              <Pizza
                size={76}
                className="mx-auto text-[#a51d26] dark:text-red-400"
              />
              <h3 className="mt-5 text-2xl font-bold text-gray-900 dark:text-[#faf0e8]">
                Good Food. Easy Ordering.
              </h3>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                Everything you need for a better pizza ordering experience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-white px-6 py-16 dark:bg-[#241311]">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-[#a51d26] dark:text-red-400">
              What Matters to Us
            </p>
            <h2 className="mt-3 text-3xl font-bold text-gray-900 dark:text-[#faf0e8]">
              What Makes PizzaHub Special
            </h2>
          </div>

          <div className="mt-12 grid gap-7 md:grid-cols-3">
            {values.map((value) => {
              const Icon = value.icon;

              return (
                <div
                  key={value.title}
                  className="rounded-xl border border-orange-100 bg-[#fffaf5] p-7 dark:border-[#482323] dark:bg-[#1d100e]"
                >
                  <Icon
                    size={30}
                    className="text-[#a51d26] dark:text-red-400"
                  />

                  <h3 className="mt-5 text-lg font-bold text-gray-900 dark:text-[#faf0e8]">
                    {value.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-400">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}