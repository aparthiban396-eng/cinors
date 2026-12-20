import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CINORS Admin Dashboard",
  description: "Internal lead, analytics, and RBAC administration for CINORS.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-screen bg-navy-950 text-white">{children}</div>;
}
