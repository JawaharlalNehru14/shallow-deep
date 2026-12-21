import Playground from "@/components/Playground";
import { playgroundExamples } from "@/lib/examples";

export const metadata = {
  title: "Code playground",
  description: "Edit and run JavaScript in an isolated sandbox. Real console output, real errors.",
};

export default function PlaygroundPage() {
  return (
    <div className="mx-auto w-full max-w-[80rem] px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
      <header className="mb-8 max-w-2xl">
        <div className="eyebrow mb-2 !text-accent">Practice</div>
        <h1 className="text-[30px] font-semibold tracking-tight">Code playground</h1>
        <p className="mt-3 text-base leading-7 text-muted">
          Pick an example, change the code and press Run. Output comes from actually executing your code in an
          isolated sandbox, so errors, edge cases and surprises are real.
        </p>
      </header>
      <Playground examples={playgroundExamples} />
    </div>
  );
}
