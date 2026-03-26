export const authFormContent = {
  login: {
    eyebrow: "Welcome Back",
    title: "Sign in to manage your workspace.",
    description:
      "Use a focused auth flow that is easy to extend later with real validation, API calls, or authentication providers.",
    submitLabel: "Log In",
    switchLabel: "Need a new account?",
    switchHref: "/signup",
    fields: [
      {
        id: "email",
        label: "Email",
        type: "email",
        placeholder: "name@company.com",
        autoComplete: "email",
      },
      {
        id: "password",
        label: "Password",
        type: "password",
        placeholder: "Enter your password",
        autoComplete: "current-password",
      },
    ],
  },
  signup: {
    eyebrow: "Create Account",
    title: "Set up your team workspace in minutes.",
    description:
      "The signup flow reuses the same form building blocks so new fields or validation rules can be introduced without duplicating UI logic.",
    submitLabel: "Create Account",
    switchLabel: "Already have an account?",
    switchHref: "/login",
    fields: [
      {
        id: "full_name",
        label: "Full name",
        placeholder: "Your full name",
        autoComplete: "name",
      },
      {
        id: "email",
        label: "Work email",
        type: "email",
        placeholder: "name@company.com",
        autoComplete: "email",
      },
      {
        id: "password",
        label: "Password",
        type: "password",
        placeholder: "Create a password",
        autoComplete: "new-password",
      },
    ],
  },
};

export const dashboardSections = [
  {
    eyebrow: "Live Snapshot",
    title: "Performance overview",
    description:
      "A top-level summary designed for quick scanning during daily standups and status checks.",
    accentClass: "bg-gradient-to-br from-cyan-500/12 via-slate-900/75 to-slate-900/75",
    stats: [
      { label: "Conversion rate", value: "18.4%" },
      { label: "Tasks completed", value: "126" },
      { label: "Open blockers", value: "05" },
      { label: "Customer health", value: "92%" },
    ],
    items: [
      "Product onboarding requests are pacing 14% above last week.",
      "Support volume is down after the latest self-serve release.",
    ],
  },
  {
    eyebrow: "Focus Areas",
    title: "Team priorities",
    description:
      "Keep stakeholders aligned on what needs attention now without mixing this logic into the page file itself.",
    items: [
      "Finalize Q2 dashboard analytics handoff.",
      "Review auth edge cases before API integration.",
      "Prepare rollout checklist for the next internal release.",
    ],
  },
  {
    eyebrow: "Activity Feed",
    title: "Recent updates",
    description:
      "Modular cards make it straightforward to swap mock data for API data later.",
    items: [
      "Anika approved the design audit 18 minutes ago.",
      "Finance exports completed for 12 workspace accounts.",
      "Three new members accepted their team invitations today.",
    ],
  },
  {
    eyebrow: "Next Steps",
    title: "Upcoming actions",
    description:
      "The dashboard shell can keep growing by adding more section data and rendering additional cards.",
    items: [
      "Schedule dashboard QA session with product and ops.",
      "Connect logout action to your auth provider.",
      "Replace sample user state with session-aware data.",
    ],
  },
];
