"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { FieldError } from "@/components/common/field-error";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { validateNewUser } from "@/lib/settings";
import type { Role } from "@/lib/types";

export function AddUserDialog({ onAdd, existing }: { onAdd: (loginId: string, role: Role) => void; existing: string[] }) {
  const [open, setOpen] = useState(false);
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("일반");
  const [errors, setErrors] = useState<{ loginId?: string; password?: string }>({});

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const next = validateNewUser({ loginId, password });
    if (!next.loginId && existing.includes(loginId.trim())) next.loginId = "이미 사용 중인 아이디입니다.";
    setErrors(next);
    if (next.loginId || next.password) {
      document.getElementById(next.loginId ? "new-user-id" : "new-user-password")?.focus();
      return;
    }
    onAdd(loginId.trim(), role);
    setOpen(false);
    setLoginId("");
    setPassword("");
    setRole("일반");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" size="lg">
          <UserPlus aria-hidden="true" data-icon="inline-start" />
          사용자 추가
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>사용자 추가</DialogTitle>
            <DialogDescription>임시 비밀번호는 사용자에게 직접 전달해 주세요. 처음 로그인한 뒤 바꾸도록 안내합니다.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Label htmlFor="new-user-id">아이디</Label>
            <Input id="new-user-id" name="loginId" autoComplete="off" spellCheck={false} value={loginId} onChange={(e) => setLoginId(e.target.value)} aria-invalid={errors.loginId ? true : undefined} aria-describedby={errors.loginId ? "new-user-id-error" : undefined} />
            <FieldError id="new-user-id-error" message={errors.loginId} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="new-user-password">임시 비밀번호</Label>
            <Input id="new-user-password" name="password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={errors.password ? true : undefined} aria-describedby={errors.password ? "new-user-password-error" : undefined} />
            <FieldError id="new-user-password-error" message={errors.password} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="new-user-role">역할</Label>
            <Select name="role" value={role} onValueChange={(v) => setRole(v as Role)}>
              <SelectTrigger id="new-user-role" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="일반">일반</SelectItem>
                <SelectItem value="관리자">관리자</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              취소
            </Button>
            <Button type="submit" size="lg">
              사용자 추가
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
