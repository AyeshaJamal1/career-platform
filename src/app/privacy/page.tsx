import { config } from "@/lib/config";

export default function Privacy() {
  return (
    <article className="card mx-auto max-w-3xl space-y-4 text-slate-700">
      <h1 className="h1 text-ink">Privacy policy & terms</h1>
      <p>{config.appName} is a student project built for learners aged 15–23. We keep data collection to the minimum needed for the service to work.</p>
      <h2 className="h2 text-ink">What we store</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li>Your name, email, a securely hashed password (bcrypt) and an <b>age group</b> — never your date of birth.</li>
        <li>Your chosen career, roadmap progress, saved resources, skills and portfolio items you add.</li>
        <li>Questions you ask the AI advisor and the agent's results, stored as logs so we can check quality and fix problems.</li>
      </ul>
      <h2 className="h2 text-ink">What we don't do</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li>We don't sell data or show ads.</li>
        <li>Your portfolio is <b>private by default</b>. If you make it public, only your name, bio, career goal and portfolio items are shown — never your email or age.</li>
        <li>Please don't type sensitive personal information (address, phone, ID numbers) into the AI advisor.</li>
      </ul>
      <h2 className="h2 text-ink">AI and job data</h2>
      <p>AI answers come from Google's Gemini models and can be wrong. Check important decisions with a teacher, counsellor or the official source. Job-market statistics are computed from public job postings obtained through job-board APIs that permit it; we link to the original postings and do not republish them. The data currently skews towards European and remote roles.</p>
      <h2 className="h2 text-ink">Under 18?</h2>
      <p>If you're under 18, make sure a parent or guardian knows you're using this site.</p>
      <h2 className="h2 text-ink">Deleting your data</h2>
      <p>Contact the site administrator to delete your account; all your progress and portfolio data is removed with it.</p>
    </article>
  );
}
