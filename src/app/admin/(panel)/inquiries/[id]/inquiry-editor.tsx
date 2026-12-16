"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { INQUIRY_STATUSES, type InquiryStatusValue, STATUS_LABELS } from "@/lib/inquiries/labels";
import { deleteInquiryAction, updateInquiryAction } from "../actions";

interface InquiryEditorProps {
  id: string;
  status: InquiryStatusValue;
  notes: string;
  canDelete: boolean;
}

export function InquiryEditor({ id, status, notes, canDelete }: InquiryEditorProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState({ status, notes });
  const [currentStatus, setCurrentStatus] = useState(status);
  const [text, setText] = useState(notes);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const dirty = currentStatus !== saved.status || text !== saved.notes;

  const save = () =>
    startTransition(async () => {
      setMessage(null);
      const result = await updateInquiryAction(id, { status: currentStatus, notes: text });
      if (!result.ok) return setMessage({ type: "error", text: result.error });
      setSaved({ status: currentStatus, notes: text.trim() });
      setText(text.trim());
      setMessage({ type: "success", text: "Saved." });
      router.refresh();
    });

  const remove = () =>
    startTransition(async () => {
      const result = await deleteInquiryAction(id);
      if (!result.ok) return setMessage({ type: "error", text: result.error });
      router.push("/admin/inquiries");
      router.refresh();
    });

  return (
    <section
      aria-labelledby="follow-up"
      className="space-y-5 rounded-xl border bg-card p-4 shadow-soft sm:p-6"
    >
      <h2 id="follow-up" className="font-display text-xl font-bold">
        Follow-up
      </h2>

      <div className="space-y-2">
        <Label htmlFor="status">Status</Label>
        <select
          id="status"
          value={currentStatus}
          onChange={(e) => setCurrentStatus(e.target.value as InquiryStatusValue)}
          className="min-h-11 w-full rounded-md border border-input bg-background px-3 text-sm sm:max-w-xs"
        >
          {INQUIRY_STATUSES.map((value) => (
            <option key={value} value={value}>
              {STATUS_LABELS[value]}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Internal notes</Label>
        <textarea
          id="notes"
          rows={4}
          value={text}
          maxLength={2000}
          onChange={(e) => setText(e.target.value)}
          className="min-h-28 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
        <p className="text-xs text-muted-foreground">
          Only staff can see these notes. Parents never see them.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t pt-4">
        <Button type="button" onClick={save} disabled={pending || !dirty}>
          {pending ? "Saving..." : "Save"}
        </Button>

        {canDelete &&
          (confirming ? (
            <>
              <Button type="button" variant="destructive" onClick={remove} disabled={pending}>
                Yes, delete permanently
              </Button>
              <Button type="button" variant="ghost" onClick={() => setConfirming(false)}>
                Cancel
              </Button>
            </>
          ) : (
            <Button type="button" variant="ghost" onClick={() => setConfirming(true)}>
              <Icon icon={Trash2} size="sm" /> Delete
            </Button>
          ))}

        {message && (
          <p
            role={message.type === "error" ? "alert" : "status"}
            className={message.type === "error" ? "text-sm text-destructive" : "text-sm text-teal"}
          >
            {message.text}
          </p>
        )}
      </div>
    </section>
  );
}
