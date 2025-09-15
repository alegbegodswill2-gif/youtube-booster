"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function Dashboard() {
  const [status, setStatus] = useState("loading");
  const [expiry, setExpiry] = useState("");
  const [report, setReport] = useState(null);

  useEffect(() => {
    const getStatus = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setStatus("not-logged-in"); return; }

      const { data } = await supabase
        .from("subscriptions")
        .select("status, expires_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      if (data) { setStatus(data.status); setExpiry(data.expires_at); } else setStatus('expired');

      const { data: rep } = await supabase
        .from('reports')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1);
      if (rep && rep.length) setReport(rep[0]);
    };
    getStatus();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold">Dashboard</h1>
      <p>Status: <span className="font-semibold">{status}</span></p>
      <p>Expires At: {expiry ? new Date(expiry).toLocaleString() : "Not set"}</p>

      <div className="mt-6">
        <h2 className="font-semibold">Today's Report</h2>
        {report ? (
          <div className="border p-3 rounded">
            <p>Subscribers: {report.subscribers ?? '—'}</p>
            <p>Views: {report.views ?? '—'}</p>
            <p>Note: {report.note ?? ''}</p>
          </div>
        ) : (
          <p className="text-gray-600">No report yet for today.</p>
        )}
      </div>
    </div>
  );
}
