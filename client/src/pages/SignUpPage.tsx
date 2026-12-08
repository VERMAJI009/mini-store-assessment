import { useState, type SubmitEvent } from "react";
import { Link } from "react-router";

const inputClass =
  "mt-1 block w-full rounded-md border border-[#D5DCCF] px-3 py-2 focus:outline-2 focus:outline-[#465640]";

const primaryClass =
  "rounded-md bg-[#465640] px-4 py-2.5 font-medium text-white hover:bg-[#364530] disabled:opacity-60";

export default function SignUpPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [created, setCreated] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setError("");

    if (name.trim().length < 2) {
      setError("Enter a name with at least two characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });

      if (response.status === 409) {
        setError("An account with this email already exists. Please sign in.");
        return;
      }

      if (response.status === 400) {
        setError("Check your name, email, and password and try again.");
        return;
      }

      if (!response.ok) {
        setError("Could not create your account. Please try again.");
        return;
      }

      setPassword("");
      setConfirmPassword("");
      setCreated(true);
    } catch {
      setError("Could not connect to the store. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-5 py-12 sm:py-20">
      <section className="rounded-xl border border-[#E4E6DF] bg-white p-6 sm:p-8">
        {created ? (
          <div className="text-center">
            <h1 className="text-2xl font-semibold">Account created</h1>
            <p className="mt-2 text-sm text-[#62685F]">
              You can now sign in with your email and password.
            </p>
            <Link to="/sign-in" className={`mt-5 inline-block ${primaryClass}`}>
              Sign in
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-center text-2xl font-semibold">
              Create an account
            </h1>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <label className="block text-sm font-medium">
                Full name
                <input
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  minLength={2}
                  maxLength={80}
                  required
                  className={inputClass}
                />
              </label>

              <label className="block text-sm font-medium">
                Email
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  maxLength={254}
                  required
                  className={inputClass}
                />
              </label>

              <label className="block text-sm font-medium">
                Password
                <input
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  minLength={8}
                  maxLength={128}
                  required
                  className={inputClass}
                />
                <span className="mt-1 block text-xs text-[#62685F]">
                  Use at least 8 characters.
                </span>
              </label>

              <label className="block text-sm font-medium">
                Confirm password
                <input
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  maxLength={128}
                  required
                  className={inputClass}
                />
              </label>

              {error && <p className="text-sm text-[#9B3D34]">{error}</p>}

              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full ${primaryClass}`}
              >
                {isSubmitting ? "Creating account…" : "Create account"}
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-[#62685F]">
              Already have an account?{" "}
              <Link
                to="/sign-in"
                className="font-medium text-[#465640] underline"
              >
                Sign in
              </Link>
            </p>
          </>
        )}
      </section>
    </main>
  );
}
