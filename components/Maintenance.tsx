/** Shown on every page while maintenance mode is on in the dashboard. */
export function Maintenance({ email }: { email: string }) {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <div className="bg-dots" aria-hidden="true" />
      <span className="eyebrow mb-6">Back soon</span>
      <h1 className="text-h1 font-[750] tracking-[-0.03em] m-0">
        The site is getting an update
      </h1>
      <p className="text-muted-foreground text-body-lg max-w-[44ch] mt-3.5 mb-0">
        It will be back shortly.
        {email && (
          <>
            {" "}
            Need something now? Write to{" "}
            <a href={`mailto:${email}`} className="text-primary">
              {email}
            </a>
            .
          </>
        )}
      </p>
    </main>
  );
}
