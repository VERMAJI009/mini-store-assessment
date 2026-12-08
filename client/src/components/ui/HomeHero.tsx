import { Link } from "react-router";
import heroImage from "../../assets/pebble-hero.jpg";

export default function HomeHero() {
  return (
    <section className="overflow-hidden rounded-2xl bg-[#F4F0E8] md:relative md:grid md:min-h-92 md:items-center">
      <div className="px-6 py-9 sm:px-10 md:relative md:z-10 md:max-w-[52%] md:py-14 lg:px-14">
        <h1 className="text-3xl leading-tight font-semibold tracking-tight text-[#22261F] sm:text-4xl lg:text-5xl">
          <span className="block">A little order.</span>
          <span className="block">A better everyday.</span>
        </h1>

        <p className="mt-4 max-w-xs leading-relaxed text-[#51594D]">
          Calm, practical essentials for your desk and home.
        </p>

        <Link
          to="/shop"
          className="mt-6 inline-flex rounded-md bg-[#465640] px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#364530]"
        >
          Shop Now
        </Link>
      </div>

      <img
        src={heroImage}
        alt=""
        fetchPriority="high"
        className="h-52 w-full object-cover object-right sm:h-64 md:absolute md:inset-0 md:h-full"
      />

      <div className="pointer-events-none absolute inset-0 hidden bg-linear-to-r from-[#F4F0E8] from-20% via-[#F4F0E8]/75 via-42% to-transparent to-68% md:block" />
    </section>
  );
}
