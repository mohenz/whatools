"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function CopyButton({ text, label, doneMessage }: { text: string; label: string; doneMessage: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(doneMessage);
    } catch {
      toast.error("복사하지 못했습니다. 직접 선택해서 복사해 주세요.");
    }
  }
  return (
    <Button type="button" variant="outline" onClick={copy}>
      <Copy aria-hidden="true" data-icon="inline-start" />
      {label}
    </Button>
  );
}
