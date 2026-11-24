"use client";

import DashShell from "../../components/design/DashShell";
import PendingApprovalScreen from "../../components/dashboard/PendingApprovalScreen";
import { useAuth } from "../../lib/auth/AuthContext";

export default function DashboardLayout({ children }) {
  const { user } = useAuth();

  if (user && user.approvalStatus === "pending") {
    return <PendingApprovalScreen user={user} />;
  }

  if (user && user.approvalStatus === "rejected") {
    return (
      <DashShell>
        <section className="empty-panel">
          <h2>Konto nie zostało zaakceptowane</h2>
          <p>Napisz do nas, jeśli chcesz wyjaśnić decyzję.</p>
          <a className="btn btn-primary" href="/website/contact">Kontakt</a>
        </section>
      </DashShell>
    );
  }

  return <DashShell>{children}</DashShell>;
}
