"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AddLeadDialog({ onCreated }: { onCreated?: () => void }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    city: "",
    state: "",
    qualification: "",
    studentType: "",
    courseInterest: "",
    source: "whatsapp",
    notes: "",
  });

  async function submit() {
    if (!form.name.trim()) return toast.error("Name is required");
    if (!form.phone && !form.email) return toast.error("Phone or email required");

    setLoading(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          whatTheyAreLookingFor: form.courseInterest,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(data.duplicate ? "Lead already exists" : "Lead added and scored");
      setOpen(false);
      setForm({
        name: "",
        phone: "",
        email: "",
        city: "",
        state: "",
        qualification: "",
        studentType: "",
        courseInterest: "",
        source: "whatsapp",
        notes: "",
      });
      onCreated?.();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to add lead");
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <Button size="sm" onClick={() => setOpen(true)}>
        Add Lead
      </Button>
    );
  }

  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle className="text-sm">Add Real Lead (WhatsApp / Instagram / Call)</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-2 md:grid-cols-3">
        <Input placeholder="Full name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Input placeholder="WhatsApp / phone *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <Input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
        <Input placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
        <Input placeholder="Qualification" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} />
        <Input placeholder="Student type (fresher, job seeker...)" value={form.studentType} onChange={(e) => setForm({ ...form, studentType: e.target.value })} />
        <Input placeholder="Course interest" value={form.courseInterest} onChange={(e) => setForm({ ...form, courseInterest: e.target.value })} />
        <select
          value={form.source}
          onChange={(e) => setForm({ ...form, source: e.target.value })}
          className="h-9 rounded-md border border-white/10 bg-[#0f1525] px-3 text-xs"
        >
          <option value="whatsapp">WhatsApp Status</option>
          <option value="instagram">Instagram</option>
          <option value="referral">Referral</option>
          <option value="inbound_call">Inbound Call</option>
          <option value="manual">Manual Entry</option>
        </select>
        <Textarea
          placeholder="Notes / last message"
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          className="md:col-span-3"
        />
        <div className="flex gap-2 md:col-span-3">
          <Button size="sm" onClick={submit} disabled={loading}>
            {loading ? "Saving..." : "Save Lead"}
          </Button>
          <Button size="sm" variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
