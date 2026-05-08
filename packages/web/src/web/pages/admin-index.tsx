import { useEffect } from "react";
import { useLocation } from "wouter";
import AdminRoute from "../components/AdminRoute";

function AdminHome() {
  const [, setLocation] = useLocation();
  useEffect(() => { setLocation("/admin/addContest"); }, [setLocation]);
  return null;
}

export default function AdminIndex() {
  return <AdminRoute><AdminHome /></AdminRoute>;
}
