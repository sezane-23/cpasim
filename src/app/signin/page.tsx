export const metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <section className="card mx-auto max-w-md p-6">
      <h1 className="text-[22px] font-semibold">Sign in</h1>
      <p className="mt-1 text-[14px] text-muted">Accounts are coming in a later phase. For now, progress is saved in this browser.</p>
      <form className="mt-5 flex flex-col gap-3">
        <label className="flex flex-col gap-1.5"><span className="text-[13px] font-medium">Email</span><input className="input" type="email" disabled placeholder="you@example.com" /></label>
        <button className="btn" type="button" disabled>Send sign-in link</button>
      </form>
    </section>
  );
}
