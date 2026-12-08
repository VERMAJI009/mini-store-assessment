import { useState } from "react";
import { Link, Navigate } from "react-router";
import { useAuth } from "../features/auth/authContext";
import LoadingIndicator from "../components/ui/LoadingIndicator";

export default function AccountPage() {
  const { auth, signOut, retryProfile } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  async function handleSignOut() {
    if (isSigningOut) return;

    setSignOutError("");
    setIsSigningOut(true);

    try {
      await signOut();
    } catch {
      setSignOutError("Could not sign out. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  }

  if (auth.status === "signed-out") {
    return <Navigate to="/sign-in" replace />;
  }

  if (auth.status === "loading") {
    return (
      <main className="mx-auto max-w-md px-5 py-12">
        <LoadingIndicator />
      </main>
    );
  }

  if (auth.status === "error") {
    return (
      <main className="mx-auto max-w-md px-5 py-12">
        <p>{auth.message}</p>
        <button
          type="button"
          onClick={retryProfile}
          className="mt-3 text-[#465640] underline"
        >
          Try again
        </button>
      </main>
    );
  }

  const { name, email } = auth.user;
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

  return (
    <main className="mx-auto max-w-md px-5 py-12 sm:py-20">
      <section className="rounded-xl border border-[#E4E6DF] bg-white p-6 sm:p-8">
        <h1 className="text-xl font-semibold">My account</h1>

        <div className="mt-6 flex items-center gap-4">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#465640] font-semibold text-white">
            {initials}
          </div>

          <div className="min-w-0">
            <p className="font-semibold">{name}</p>
            <p className="break-all text-sm text-[#62685F]">{email}</p>
          </div>
        </div>

        <div className="mt-6 border-t border-[#E4E6DF] pt-5">
          {signOutError && (
            <p className="mb-3 text-sm text-[#9B3D34]">{signOutError}</p>
          )}

          <div className="flex flex-wrap gap-3">
            <Link
              to="/account/orders"
              className="rounded-md bg-[#465640] px-4 py-2 text-sm font-medium text-white hover:bg-[#364530]"
            >
              My orders
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="rounded-md border border-[#465640] px-4 py-2 text-sm font-medium text-[#465640] hover:bg-[#E9EDE3] disabled:opacity-60"
            >
              {isSigningOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
