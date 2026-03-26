import "./globals.css";

export const metadata = {
  title: "Workspace Portal",
  description: "Scalable App Router workspace with auth and dashboard flows.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-slate-950 text-slate-100">
        {children}
      </body>
    </html>
  );
}
