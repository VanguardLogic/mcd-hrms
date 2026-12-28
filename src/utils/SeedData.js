import { resetDemoData } from "../backend";

export const seedDatabase = async () => {
  const confirmed = window.confirm(
    "This will reset all local demo data (employees, attendance, payroll, tasks, recruitment, leaves, grievances).\n\nContinue?"
  );
  if (!confirmed) return;

  await resetDemoData();
  alert("Local demo data reset cleanly.");
};
