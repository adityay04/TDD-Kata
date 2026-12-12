
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../useAuth";
import heroArtwork from "../../../assets/hero.png";

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate("/events");
    } catch (error) {
      setError(
        error.response?.data?.detail ||
          "Unable to log in. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="page-enter relative min-h-screen overflow-hidden bg-[#ffffff] text-[#201f20]">
      <div className="pointer-events-none absolute left-[-10rem] top-[-12rem] h-[30rem] w-[30rem] rounded-full bg-[#2e5bff]/10 blur-[100px]" />
      <div className="pointer-events-none absolute bottom-[-16rem] right-[-8rem] h-[34rem] w-[34rem] rounded-full bg-[#2e5bff]/5 blur-[120px]" />

      <div className="relative mx-auto grid min-h-screen max-w-[1440px] lg:grid-cols-[1.08fr_.92fr]">
        <section className="hidden flex-col justify-between border-r border-[#e0e0df] px-12 py-10 lg:flex xl:px-16">
          <Link to="/" className="brand-font flex w-fit items-center text-xl font-black tracking-tight" aria-label="TDD KATA home">
            TDD KATA
          </Link>

          <div className="max-w-xl">
            <p className="mb-5 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.28em] text-[#2e5bff]">
              <span className="h-px w-8 bg-[#2e5bff]" />
              Your experiences, organized
            </p>
            <h2 className="text-5xl font-bold leading-[1.05] tracking-[-0.045em] xl:text-6xl">
              Every good night
              <br />
              <span className="text-[#2e5bff]">starts here.</span>
            </h2>
            <p className="mt-6 max-w-md text-base leading-7 text-[#606060]">
              Discover events, reserve seats instantly, and manage every booking from one polished workspace.
            </p>

            <div className="mt-10 grid grid-cols-3 gap-3">
              {[["01", "Discover"], ["02", "Book"], ["03", "Experience"]].map(([number, label]) => (
                <div key={number} className="rounded-2xl border border-[#e0e0df] bg-[#f7f6f6] p-4">
                  <p className="text-xs font-bold text-[#2e5bff]">{number}</p>
                  <p className="mt-3 text-sm font-semibold text-[#201f20]">{label}</p>
                </div>
              ))}
            </div>

            <div className="relative mt-8 h-28 overflow-hidden rounded-2xl border border-[#e0e0df] bg-[#f7f6f6]">
              <div className="absolute -right-4 -top-16 h-52 w-52 rounded-full border border-[#2e5bff]/15" />
              <img
                src={heroArtwork}
                alt="Abstract ticket booking artwork"
                className="brand-artwork absolute -bottom-16 right-3 h-44 w-44 object-contain opacity-90"
              />
              <p className="absolute bottom-5 left-5 text-xs font-bold uppercase tracking-[0.18em] text-[#2e5bff]">
                Ticketing made clear
              </p>
            </div>
          </div>

          <p className="text-xs text-[#606060]">One account. Every experience.</p>
        </section>

        <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-12">
          <div className="w-full max-w-md">
            <Link to="/" className="brand-font mb-12 flex w-fit items-center text-lg font-black lg:hidden" aria-label="TDD KATA home">
              TDD KATA
            </Link>

            <div className="mb-8">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-[#2e5bff]">Welcome back</p>
              <h1 className="text-4xl font-bold tracking-[-0.035em]">Sign in to your account</h1>
              <p className="mt-3 text-sm text-[#606060]">Continue to your events and bookings.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[#606060]">Email</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="min-h-14 w-full rounded-xl border border-[#e0e0df] bg-[#f7f6f6] px-4 text-sm text-[#201f20] outline-none transition placeholder:text-[#606060] focus:border-[#2e5bff]/70 focus:ring-4 focus:ring-[#2e5bff]/[0.06]"
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[#606060]">Password</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="min-h-14 w-full rounded-xl border border-[#e0e0df] bg-[#f7f6f6] px-4 text-sm text-[#201f20] outline-none transition placeholder:text-[#606060] focus:border-[#2e5bff]/70 focus:ring-4 focus:ring-[#2e5bff]/[0.06]"
                />
              </div>

              {error && (
                <div role="alert" className="rounded-xl border border-red-500/25 bg-red-500/[0.08] px-4 py-3 text-sm text-red-600">{error}</div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="min-h-14 w-full rounded-xl bg-[#2e5bff] px-5 text-sm font-bold text-[#ffffff] shadow-[0_12px_35px_rgba(46,91,255,.12)] transition hover:-translate-y-0.5 hover:bg-[#214be4] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Signing in..." : "Log in"}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-[#606060]">
              New to TDD KATA?{" "}
              <Link to="/register" className="font-bold text-[#2e5bff] hover:text-[#214be4]">Create an account</Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default LoginPage;
