import Image from "next/image";
import Link from "next/link";

import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Heart,
  Leaf,
  MapPin,
  Pizza,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";

const categories = [
  {
    name: "Classic Pizzas",
    description: "Timeless flavors everyone loves.",
    icon: Pizza,
  },
  {
    name: "Vegetarian",
    description: "Fresh ingredients, full of flavor.",
    icon: Leaf,
  },
  {
    name: "Meat Lovers",
    description: "A satisfying choice for meat fans.",
    icon: ShoppingBag,
  },
  {
    name: "Specialty Pizzas",
    description: "Something different, something special.",
    icon: Sparkles,
  },
  {
    name: "Sides & Appetizers",
    description: "The perfect addition to your pizza.",
    icon: Heart,
  },
  {
    name: "Drinks & Desserts",
    description: "Complete your perfect meal.",
    icon: Sparkles,
  },
];

const benefits = [
  {
    icon: ShieldCheck,
    title: "Quality Ingredients",
    description:
      "We believe great pizza starts with carefully selected ingredients and attention to every detail.",
  },
  {
    icon: Clock,
    title: "Easy Ordering",
    description:
      "Discover your favorites and place your order through a simple and convenient experience.",
  },
  {
    icon: Truck,
    title: "Order Tracking",
    description:
      "Stay updated on your order and know what's happening at every stage.",
  },
];

const steps = [
  {
    number: "01",
    title: "Explore the Menu",
    description:
      "Discover different flavors, categories, and pizzas from our restaurant partners.",
  },
  {
    number: "02",
    title: "Place Your Order",
    description:
      "Choose your favorite pizza and provide your delivery details.",
  },
  {
    number: "03",
    title: "Enjoy Every Bite",
    description:
      "Track your order and get ready to enjoy something delicious.",
  },
];

export default function HomePage() {
  return (
    <div className="overflow-hidden bg-[#fffaf5] dark:bg-[#171313]">
      {/* ================= HERO SECTION ================= */}
      <section className="relative isolate flex min-h-[620px] items-center bg-[#160c09] sm:min-h-[680px] lg:min-h-[720px]">
        <Image
          src="/images/Banner.jpeg"
          alt="Freshly baked pepperoni pizza with melted cheese"
          fill
          priority
          sizes="100vw"
          className="absolute inset-0 -z-20 object-cover object-center"
        />

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#100806]/95 via-[#160b08]/75 to-[#160b08]/10" />

        <div className="mx-auto w-full max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#e9a45b]/40 bg-[#a51d26]/20 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#ffc27f]">
              <Sparkles size={14} />
              Welcome to PizzaHub
            </div>

            <h1 className="mt-7 text-5xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-6xl lg:text-7xl">
              Good Food.
              <br />
              Great Moments.
              <br />
              <span className="text-[#ffad64]">Better Pizza.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-white/75 sm:text-lg">
              Discover delicious pizzas, explore exciting flavors, and
              order your favorites from restaurants you love.
              Your next great pizza experience starts here.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/menu"
                className="group inline-flex items-center gap-3 rounded-full bg-[#b3262e] px-7 py-4 text-sm font-bold text-white shadow-lg shadow-black/20 transition hover:-translate-y-1 hover:bg-[#d0373d]"
              >
                Explore Our Menu
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-7 py-4 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white hover:text-[#a51d26]"
              >
                Join PizzaHub
                <ArrowUpRight size={17} />
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-white/15 pt-7">
              <div>
                <p className="text-xl font-bold text-white">Fresh</p>
                <p className="mt-1 text-xs text-white/55">
                  Quality ingredients
                </p>
              </div>

              <div className="h-9 w-px bg-white/20" />

              <div>
                <p className="text-xl font-bold text-white">Simple</p>
                <p className="mt-1 text-xs text-white/55">
                  Easy ordering
                </p>
              </div>

              <div className="h-9 w-px bg-white/20" />

              <div>
                <p className="text-xl font-bold text-white">Convenient</p>
                <p className="mt-1 text-xs text-white/55">
                  Order tracking
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-[#a51d26] via-[#f0a15c] to-transparent" />
      </section>

      {/* ================= CATEGORIES ================= */}
      <section className="px-5 py-20 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#b3262e] dark:text-[#f08080]">
                Find your favorite
              </span>

              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#35231f] dark:text-[#f5e9e2] sm:text-4xl">
                Explore Our Categories
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-7 text-[#88766e] dark:text-[#b8aaa2] sm:text-base">
                From timeless classics to exciting specialties,
                discover something delicious for every craving.
              </p>
            </div>

            <Link
              href="/menu"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#a51d26] transition hover:gap-3 dark:text-[#f08080]"
            >
              Browse All Menu
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => {
              const Icon = category.icon;

              return (
                <Link
                  href={`/menu?category=${encodeURIComponent(category.name)}`}
                  key={category.name}
                  className="group flex items-center gap-5 rounded-2xl border border-[#efe3d9] bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[#e5b7a5] hover:shadow-lg dark:border-white/10 dark:bg-[#211b19] dark:hover:border-[#8f4945]"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#fff0e8] text-[#a51d26] transition group-hover:bg-[#a51d26] group-hover:text-white dark:bg-[#3a2422] dark:text-[#f08080] dark:group-hover:bg-[#a51d26] dark:group-hover:text-white">
                    <Icon size={25} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-[#35231f] transition group-hover:text-[#a51d26] dark:text-[#f5e9e2] dark:group-hover:text-[#f08080]">
                      {category.name}
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-[#96847b] dark:text-[#b8aaa2]">
                      {category.description}
                    </p>
                  </div>

                  <ArrowUpRight
                    size={19}
                    className="shrink-0 text-[#bba79c] transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#a51d26] dark:text-[#8e7d75] dark:group-hover:text-[#f08080]"
                  />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= WHY PIZZAHUB ================= */}
      <section className="bg-[#f7eee6] px-5 py-20 dark:bg-[#1d1715] sm:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#b3262e] dark:text-[#f08080]">
              The PizzaHub Experience
            </span>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#35231f] dark:text-[#f5e9e2] sm:text-4xl">
              More Than Just Pizza
            </h2>

            <p className="mt-4 text-sm leading-7 text-[#88766e] dark:text-[#b8aaa2] sm:text-base">
              Great food deserves a great experience. We make
              discovering and ordering your favorite pizzas easier.
            </p>
          </div>

          <div className="mt-14 grid gap-7 md:grid-cols-3">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div
                  key={benefit.title}
                  className="rounded-3xl border border-[#eddfd4] bg-[#fffaf5] p-8 transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-[#29211e]"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#a51d26] text-white shadow-md shadow-[#a51d26]/15">
                    <Icon size={25} />
                  </div>

                  <h3 className="mt-7 text-xl font-bold text-[#35231f] dark:text-[#f5e9e2]">
                    {benefit.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#88766e] dark:text-[#b8aaa2]">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section className="px-5 py-20 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#b3262e] dark:text-[#f08080]">
              Simple & Convenient
            </span>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#35231f] dark:text-[#f5e9e2] sm:text-4xl">
              Your Pizza Journey
            </h2>

            <p className="mt-4 text-sm text-[#88766e] dark:text-[#b8aaa2] sm:text-base">
              Three simple steps between you and your favorite pizza.
            </p>
          </div>

          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.number} className="relative text-center">
                <span className="text-6xl font-black tracking-tight text-[#f0e1d6] dark:text-[#49332d]">
                  {step.number}
                </span>

                <h3 className="mt-3 text-xl font-bold text-[#35231f] dark:text-[#f5e9e2]">
                  {step.title}
                </h3>

                <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-[#88766e] dark:text-[#b8aaa2]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FINAL CTA ================= */}
      <section className="px-5 pb-20 sm:px-8 lg:pb-24">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#741b22] px-7 py-16 text-center sm:px-12 lg:py-20">
          <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full border-[35px] border-white/5" />
          <div className="absolute -bottom-32 -right-16 h-72 w-72 rounded-full border-[40px] border-white/5" />

          <div className="relative z-10 mx-auto max-w-2xl">
            <MapPin size={28} className="mx-auto text-[#ffbd83]" />

            <h2 className="mt-5 text-3xl font-extrabold text-white sm:text-4xl">
              Your Next Favorite Pizza
              <br className="hidden sm:block" />
              Is Waiting for You.
            </h2>

            <p className="mt-5 text-sm leading-7 text-white/70 sm:text-base">
              Explore the menu, discover exciting flavors, and make
              your next meal a little more special with PizzaHub.
            </p>

            <Link
              href="/menu"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-white px-8 py-4 text-sm font-bold text-[#a51d26] transition hover:-translate-y-1 hover:bg-[#fff0e5]"
            >
              Explore Menu
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}