export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="flex flex-col justify-center bg-ink px-6 py-10 text-white lg:px-16">
        <p className="text-4xl font-bold tracking-tight lg:text-5xl">
          Doubt<span className="bg-highlighter px-1 text-ink">Desk</span>
        </p>
        <p className="mt-4 max-w-md text-lg text-white/75">
          Practise JavaScript, get hints that don't give the answer away, and ask your instructor when you're still stuck.
        </p>
        <figure aria-label="Example of a hint on a line of code" className="mt-10 max-w-md max-lg:hidden">
          <pre className="rounded-t-[6px] bg-[#101A33] p-5 font-mono text-sm leading-7 text-white/85 ring-1 ring-white/15">
            {"function sumArray(numbers) {\n  let total;\n"}
            <span className="bg-highlighter text-ink">{"  for (const n of numbers) total += n;"}</span>
            {"\n  return total;\n}"}
          </pre>
          <figcaption className="rounded-b-[6px] bg-white px-5 py-4 text-ink">
            <span className="bg-highlighter px-1.5 text-sm font-semibold">Hint 1</span>
            <span className="mt-2 block">What is the value of total before the loop adds the first number?</span>
          </figcaption>
        </figure>
      </aside>
      <main className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
