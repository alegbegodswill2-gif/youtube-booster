"use client";
import { supabase } from "@/lib/supabaseClient";

export default function Payment() {
  const usdtAddress = process.env.NEXT_PUBLIC_OWNER_TRON_ADDRESS || 'YOUR_TRC20_WALLET_ADDRESS';

  const requestApproval = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return alert("Login first");

    const { error } = await supabase.from("payments").insert({
      user_id: user.id,
      amount: 0.7,
      currency: 'USDT',
      network: 'TRC20',
      status: 'pending'
    });

    if (error) { console.error(error); alert('Failed to record payment request'); }
    else alert("Payment submitted! Wait for admin approval.");
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold">Payment</h1>
      <p>Send <b>0.7 USDT (TRC20)</b> to:</p>
      <pre className="bg-gray-200 p-2 rounded">{usdtAddress}</pre>
      <button onClick={requestApproval} className="bg-green-500 text-white px-4 py-2 mt-4 rounded">I’ve Paid</button>
    </div>
  );
}
