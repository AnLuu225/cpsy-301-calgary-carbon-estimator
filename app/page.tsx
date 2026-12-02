import Link from "next/link";
import { HOUSE } from "../lib/carbon";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f5f7f4] text-slate-900">
      <header className="border-b border-slate-200 bg-white shadow-sm">
        <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-500 text-xl font-bold text-white shadow-md">C</span>
            <span><span className="block text-xl font-extrabold tracking-tight"><span className="text-emerald-700">Carbon</span>Estimator</span><span className="block text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Embodied Carbon Tool</span></span>
          </Link>
          <div className="flex items-center gap-5 text-sm font-medium"><a href="#about" className="hover:text-emerald-700">About</a><Link href="/calculator" className="rounded-lg bg-emerald-700 px-5 py-3 text-white hover:bg-emerald-800">Calculator</Link></div>
        </nav>
      </header>
      <main>
        <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 lg:grid-cols-2">
          <div>
            <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-800">Sustainable Construction · Calgary</span>
            <h1 className="mt-8 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">Understand the Carbon Footprint of a Small Calgary House</h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">Estimate embodied carbon emissions from building materials, explore how construction choices affect the environment, and compare alternatives to make more informed decisions.</p>
            <p className="mt-4 text-slate-600">Our prototype focuses on one hypothetical small residential house in downtown Calgary.</p>
            <div className="mt-9 flex flex-wrap gap-4"><Link href="/calculator" className="rounded-xl bg-emerald-700 px-7 py-4 font-semibold text-white shadow-md hover:bg-emerald-800">Start Calculating →</Link><a href="#about" className="rounded-xl border border-slate-300 bg-white px-7 py-4 font-semibold hover:bg-slate-100">Learn More</a></div>
          </div>
          <div className="rounded-3xl bg-gradient-to-br from-emerald-900 to-teal-500 p-8 shadow-xl">
            <div className="rounded-2xl bg-white p-8 shadow-lg">
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">Project scenario</span>
              <h2 className="mt-5 text-2xl font-bold">{HOUSE.name}</h2>
              <p className="mt-2 text-slate-600">{HOUSE.location}</p>
              <div className="mt-7 grid grid-cols-2 gap-4"><div className="rounded-xl bg-emerald-50 p-4"><p className="text-sm text-slate-500">Floor area</p><p className="text-2xl font-bold text-emerald-800">{HOUSE.floorArea} m²</p></div><div className="rounded-xl bg-emerald-50 p-4"><p className="text-sm text-slate-500">Scope</p><p className="font-semibold text-emerald-800">5 materials</p></div></div>
              <p className="mt-6 text-sm leading-6 text-slate-500">Illustrative scenario only — not an actual Calgary house design or verified lifecycle assessment.</p>
            </div>
          </div>
        </section>
        <section id="about" className="border-t border-slate-200 bg-white px-6 py-20"><div className="mx-auto max-w-7xl"><h2 className="text-3xl font-bold">Why Embodied Carbon Matters</h2><p className="mt-5 max-w-3xl leading-8 text-slate-600">Embodied carbon refers to greenhouse gas emissions associated with producing, transporting, and constructing building materials, as well as other lifecycle stages depending on the assessment boundary.</p><div className="mt-10 grid gap-5 md:grid-cols-3">{[{title:"Estimate Emissions",text:"Enter quantities for materials in the same Calgary house scenario."},{title:"Compare Alternatives",text:"Compare a baseline and an alternative material scenario for that same house."},{title:"Understand Your Results",text:"See material contributions, total kg CO₂e, and kg CO₂e/m²."}].map((item,i)=><div key={item.title} className="rounded-2xl border border-slate-200 bg-[#f8faf8] p-7"><span className="text-2xl font-bold text-emerald-700">0{i+1}</span><h3 className="mt-4 text-xl font-bold">{item.title}</h3><p className="mt-3 leading-7 text-slate-600">{item.text}</p></div>)}</div></div></section>
        <section className="px-6 py-20"><div className="mx-auto max-w-5xl rounded-3xl bg-emerald-900 px-8 py-14 text-center text-white"><h2 className="text-3xl font-bold">Ready to Explore Your House&apos;s Impact?</h2><p className="mx-auto mt-4 max-w-2xl text-emerald-100">Use the small Calgary house scenario to explore estimated embodied carbon emissions.</p><Link href="/calculator" className="mt-7 inline-block rounded-xl bg-white px-8 py-4 font-semibold text-emerald-900">Open Calculator →</Link></div></section>
      </main>
      <footer className="border-t border-slate-200 bg-white px-6 py-8 text-center text-sm text-slate-500">© 2026 Embodied Carbon Estimator · Educational prototype</footer>
    </div>
  );
}