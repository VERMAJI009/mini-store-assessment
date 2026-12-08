import { useState, type SubmitEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../features/auth/authContext";

export default function SignInPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();
  const returnToCheckout = searchParams.get("next") === "checkout";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setError("");
    setIsSubmitting(true);

    try {
      await signIn(email.trim(), password);
      navigate(returnToCheckout ? "/checkout" : "/account", { replace: true });
    } catch (error) {
      setError(
        error instanceof Error && !(error instanceof TypeError)
          ? error.message
          : "Could not connect to the store. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-5 py-12 sm:py-20">
      <section className="rounded-xl border border-[#E4E6DF] bg-white p-6 sm:p-8">
        <h1 className="text-center text-2xl font-semibold">Sign in</h1>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium">
            Email
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="mt-1 block w-full rounded-md border border-[#D5DCCF] px-3 py-2 focus:outline-2 focus:outline-[#465640]"
            />
          </label>

          <label className="block text-sm font-medium">
            Password
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="mt-1 block w-full rounded-md border border-[#D5DCCF] px-3 py-2 focus:outline-2 focus:outline-[#465640]"
            />
          </label>

          {error && <p className="text-sm text-[#9B3D34]">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-md bg-[#465640] px-4 py-2.5 font-medium text-white hover:bg-[#364530] disabled:opacity-60"
          >
            {isSubmitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-[#62685F]">
          New here?{" "}
          <Link
            to={returnToCheckout ? "/sign-up?next=checkout" : "/sign-up"}
            className="font-medium text-[#465640] underline"
          >
            Create an account
          </Link>
        </p>
      </section>
    </main>
  );
}
