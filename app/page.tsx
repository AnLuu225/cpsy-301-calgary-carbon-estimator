import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f5f7f4] text-slate-900">
      {/* Navigation */}
      <header className="border-b border-slate-200 bg-white shadow-sm">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-500 shadow-md">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/30 bg-white/20 text-lg font-bold text-white">
                C
              </div>
            </div>

            <div>
              <p className="text-xl font-extrabold tracking-tight text-slate-900">
                <span className="text-emerald-700">Carbon</span>Estimator
              </p>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
                Embodied Carbon Tool
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="hidden text-sm font-medium text-slate-700 hover:text-emerald-700 sm:block"
            >
              Home
            </Link>

            <a
              href="#about"
              className="hidden text-sm font-medium text-slate-700 hover:text-emerald-700 sm:block"
            >
              About
            </a>

            <Link
              href="/calculator"
              className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Calculator
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <main>
        <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 lg:grid-cols-2 lg:py-32">
          <div>
            <span className="inline-block rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-800">
              Sustainable Construction
            </span>

            <h1 className="mt-7 text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Understand the Carbon Footprint of Your Building
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Estimate embodied carbon emissions from building materials,
              explore how construction choices affect the environment,
              and compare alternatives to make more informed decisions.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/calculator"
                className="rounded-xl bg-emerald-700 px-7 py-4 font-semibold text-white shadow-md transition hover:-translate-y-1 hover:bg-emerald-800"
              >
                Start Calculating →
              </Link>

              <a
                href="#about"
                className="rounded-xl border border-slate-300 bg-white px-7 py-4 font-semibold text-slate-800 transition hover:bg-slate-100"
              >
                Learn More
              </a>
            </div>
          </div>

          {/* Visual panel */}
          <div className="relative flex min-h-[380px] items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-700 to-teal-500 p-8 shadow-xl">
            <div className="absolute -right-12 -top-16 h-56 w-56 rounded-full bg-white/10" />
            <div className="absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-white/10" />

            <div className="relative w-full max-w-sm rounded-2xl border border-white/30 bg-white/95 p-7 shadow-2xl">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-bold text-slate-800">Carbon Overview</h2>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Preview
                </span>
              </div>

              <p className="text-sm text-slate-500">
                Example embodied carbon estimate
              </p>

              <p className="mt-2 text-4xl font-bold text-emerald-800">
                12,450
                <span className="ml-2 text-base font-medium text-slate-500">
                  kg CO₂e
                </span>
              </p>

              <div className="mt-8 space-y-5">
                {[
                  { name: "Concrete", value: 60, color: "bg-emerald-700" },
                  { name: "Steel", value: 28, color: "bg-teal-500" },
                  { name: "Timber", value: 12, color: "bg-lime-500" },
                ].map((material) => (
                  <div key={material.name}>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="font-medium text-slate-700">
                        {material.name}
                      </span>
                      <span className="text-slate-500">{material.value}%</span>
                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${material.color}`}
                        style={{ width: `${material.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <p className="mt-6 text-xs text-slate-400">
                Illustrative data only — not an actual calculation.
              </p>
            </div>
          </div>
        </section>

        {/* Features */}
        <section
          id="about"
          className="border-t border-slate-200 bg-white px-6 py-24"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Why Embodied Carbon Matters
              </h2>

              <p className="mt-5 text-lg leading-8 text-slate-600">
                Embodied carbon refers to greenhouse gas emissions associated
                with producing, transporting, and constructing building
                materials, as well as other lifecycle stages depending on
                the assessment boundary.
              </p>
            </div>

            <div className="mt-14 grid gap-7 md:grid-cols-3">
              {[
                {
                  number: "01",
                  title: "Estimate Emissions",
                  description:
                    "Calculate estimated greenhouse gas emissions from selected building materials and quantities.",
                },
                {
                  number: "02",
                  title: "Compare Alternatives",
                  description:
                    "Compare material or building choices to understand their potential environmental impacts.",
                },
                {
                  number: "03",
                  title: "Understand Your Results",
                  description:
                    "Explore clear breakdowns and relatable comparisons that make carbon emissions easier to understand.",
                },
              ].map((feature) => (
                <article
                  key={feature.number}
                  className="rounded-2xl border border-slate-200 bg-[#f8faf8] p-8 transition hover:border-emerald-300 hover:shadow-lg"
                >
                  <span className="text-3xl font-bold text-emerald-700">
                    {feature.number}
                  </span>

                  <h3 className="mt-6 text-xl font-bold">{feature.title}</h3>

                  <p className="mt-4 leading-7 text-slate-600">
                    {feature.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="px-6 py-20">
          <div className="mx-auto max-w-5xl rounded-3xl bg-emerald-900 px-8 py-16 text-center text-white">
            <h2 className="text-3xl font-bold sm:text-4xl">
              Ready to Explore Your Building&apos;s Impact?
            </h2>

            <p className="mx-auto mt-5 max-w-2xl leading-8 text-emerald-100">
              Start with a building type, choose your materials,
              and explore estimated embodied carbon emissions.
            </p>

            <Link
              href="/calculator"
              className="mt-8 inline-block rounded-xl bg-white px-8 py-4 font-semibold text-emerald-900 transition hover:bg-emerald-100"
            >
              Open Calculator →
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 text-sm text-slate-500 sm:flex-row">
          <p>© 2026 Embodied Carbon Estimator</p>
          <p>Educational prototype · Sustainable Building Design</p>
        </div>
      </footer>
    </div>
  );
}