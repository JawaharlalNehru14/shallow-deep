import EmployeeEditor from "@/components/project/EmployeeEditor";

export const metadata = {
  title: "Employee Profile Editor",
  description: "A working React app that demonstrates shallow copy bugs, structuredClone and immutable updates side by side.",
};

export default function ProjectPage() {
  return (
    <div className="mx-auto w-full max-w-[80rem] px-4 pb-24 pt-10 sm:px-6 sm:pt-14">
      <header className="mb-10 max-w-2xl">
        <div className="eyebrow mb-2 !text-accent">Project</div>
        <h1 className="text-[30px] font-semibold tracking-tight">Employee Profile Editor</h1>
        <p className="mt-3 text-base leading-7 text-muted">
          A real edit-profile form wired to three different copying strategies. Edit the employee, then watch what
          happens to the original data. The shallow copy bug here is not scripted: the app genuinely mutates shared
          objects.
        </p>
      </header>
      <EmployeeEditor />
    </div>
  );
}
