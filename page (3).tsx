"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function Admin() {
  const [logs, setLogs] = useState([]);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const { data: logs } = await supabase.from("admin_logs").select("*").order("created_at", { ascending: false }).limit(50);
      setLogs(logs || []);
      const { data: payments } = await supabase
        .from("payments")
        .select("id, user_id, amount, currency, status, created_at, users(email)")
        .eq('status', 'pending')
        .order('created_at', { ascending: false });
      setPayments(payments || []);
    };
    fetchData();
  }, []);

  const approvePayment = async (payment) => {
    await supabase.from('payments').update({ status: 'confirmed' }).eq('id', payment.id);

    const { data: sub } = await supabase.from('subscriptions').select('*').eq('user_id', payment.user_id).single();
    let newExpiry = new Date();
    if (sub && sub.expires_at && new Date(sub.expires_at) > new Date()) newExpiry = new Date(sub.expires_at);
    newExpiry.setHours(newExpiry.getHours() + 24);

    if (sub) await supabase.from('subscriptions').update({ expires_at: newExpiry.toISOString(), status: 'active' }).eq('id', sub.id);
    else await supabase.from('subscriptions').insert({ user_id: payment.user_id, status: 'active', expires_at: newExpiry.toISOString() });

    await supabase.from('admin_logs').insert({ admin_id: 'admin', action: 'Payment Approved', details: `Payment ${payment.id} approved for user ${payment.user_id}` });
    alert('Payment approved'); location.reload();
  };

  const rejectPayment = async (paymentId) => {
    await supabase.from('payments').update({ status: 'rejected' }).eq('id', paymentId);
    await supabase.from('admin_logs').insert({ admin_id: 'admin', action: 'Payment Rejected', details: `Payment ${paymentId} rejected` });
    alert('Rejected'); location.reload();
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold">Admin Panel</h1>

      <div className="mt-6">
        <h2 className="font-semibold">Pending Payments</h2>
        {payments.length === 0 ? <p>No pending payments</p> : (
          <ul>
            {payments.map((p) => (
              <li key={p.id} className="border-b py-2">
                <b>{p.users?.email ?? p.user_id}</b> — {p.amount} {p.currency} — {new Date(p.created_at).toLocaleString()}
                <div className="mt-2">
                  <button onClick={() => approvePayment(p)} className="px-3 py-1 bg-green-600 text-white rounded mr-2">Approve</button>
                  <button onClick={() => rejectPayment(p.id)} className="px-3 py-1 bg-red-600 text-white rounded">Reject</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-6">
        <h2 className="font-semibold">Logs</h2>
        <ul>
          {logs.map((l, i) => (
            <li key={i} className="border-b py-1">
              <b>{l.action}</b> — {l.details} <span className="text-sm text-gray-500">{new Date(l.created_at).toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
