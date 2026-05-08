import { Redirect } from "wouter";
import { useEffect, useState } from "react";
import { apiIsAdmin } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export default function AdminRoute({ children }: { children: React.ReactNode }) {
  const { loading } = useAuth();
  const [checked, setChecked] = useState(false);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    apiIsAdmin().then(setAllowed).finally(() => setChecked(true));
  }, []);

  if (loading || !checked) return <div className="min-h-screen bg-[#111] text-white flex items-center justify-center">Loading...</div>;
  if (!allowed) return <Redirect to="/" />;
  return <>{children}</>;
}
