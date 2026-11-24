"use client";

import { useEffect, useState } from "react";
import foodDonationService from "../../../services/foodDonationService";
import { useAuth } from "../../../lib/auth/AuthContext";

export default function DonationHistoryPage() {
  const { user } = useAuth();
  const [donations, setDonations] = useState([]);

  useEffect(() => {
    if (!user) return;
    foodDonationService.getMyDonations().then((data) => {
      const list = data?.donations || data || [];
      setDonations(Array.isArray(list) ? list : []);
    }).catch(() => setDonations([]));
  }, [user]);

  const total = donations.reduce((sum, item) => sum + (item.payment?.amount || 0), 0);

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Pomoc</p>
          <h1>Historia pomocy</h1>
          <p>Wsparcie, które już przekazałeś zwierzętom i opiekunom.</p>
        </div>
      </div>
      <div className="history-summary">
        <article className="stat-card"><div className="stat-top">Wpłaty</div><div className="stat-value">{donations.length}</div></article>
        <article className="stat-card"><div className="stat-top">Suma</div><div className="stat-value">{total}<span>zł</span></div></article>
        <article className="stat-card"><div className="stat-top">Zwierzęta</div><div className="stat-value">{new Set(donations.map((item) => item.petId?._id || item.petId).filter(Boolean)).size}</div></article>
      </div>
      <div className="panel table-wrap">
        <table className="history-table">
          <thead><tr><th>Zwierzak</th><th>Rodzaj</th><th>Kwota</th><th>Status</th></tr></thead>
          <tbody>
            {donations.map((item) => (
              <tr key={item._id}>
                <td>{item.petId?.name || "Zwierzak"}<small>{item.petId?.breed || item.petId?.species || ""}</small></td>
                <td>{item.donationType === "sponsorship" ? "Opieka" : "Zakup"}</td>
                <td>{item.payment?.amount || 0} {item.payment?.currency || "PLN"}</td>
                <td><span className="badge">{item.status || item.payment?.status || "Zapisane"}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        {donations.length === 0 && <div className="panel-foot">Nie masz jeszcze zapisanej pomocy.</div>}
      </div>
    </>
  );
}
