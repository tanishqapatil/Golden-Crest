export const appRoutes = {
  admin: "/admin",
  adminDraws: "/admin/draws",
  charities: "/charities",
  login: "/login",
  signup: "/signup",
  dashboard: "/dashboard",
  dashboardVerifyBase: "/dashboard/verify",
  scores: "/dashboard/scores",
  subscribe: "/subscribe",
  premiumFeature: "/dashboard/premium-feature",
};

export const authRoutes = [
  { href: appRoutes.login, label: "Login" },
  { href: appRoutes.signup, label: "Sign Up" },
];
