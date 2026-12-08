"use client";

import { useState } from "react";
import { toast } from "sonner";
import { DataRows } from "@/components/common/data-rows";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import type { Role, UserAccount } from "@/lib/types";
import { AddUserDialog } from "./add-user-dialog";

export function UsersPanel({ initial, currentLoginId }: { initial: UserAccount[]; currentLoginId: string }) {
  const [users, setUsers] = useState(initial);

  // ponytail: 실제 계정 API(설계 v0.2 4장 users)는 백엔드 구현 때 연결한다
  function add(loginId: string, role: Role) {
    setUsers((cur) => [...cur, { loginId, role, createdAt: new Date().toISOString() }]);
    toast.success("사용자를 추가했습니다.");
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-3xl text-sm text-muted-foreground">팀 내부용으로 운영할 때 계정을 발급·관리합니다.</p>
        <AddUserDialog onAdd={add} existing={users.map((u) => u.loginId)} />
      </div>
      <DataRows
        caption="사용자 목록"
        items={users}
        getKey={(u) => u.loginId}
        columns={[
          { header: "아이디", cell: (u) => u.loginId, mono: true },
          { header: "역할", cell: (u) => <Badge variant="outline" className="h-6 px-2.5">{u.role}</Badge> },
          { header: "만든 날짜", cell: (u) => formatDate(u.createdAt) },
        ]}
        actions={(u) => (
          <>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button type="button" variant="outline" aria-label={`${u.loginId} 비밀번호 재설정`}>
                  비밀번호 재설정
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>비밀번호를 재설정할까요?</AlertDialogTitle>
                  <AlertDialogDescription>{u.loginId} 계정에 새 임시 비밀번호가 발급되고 기존 비밀번호는 사용할 수 없게 됩니다.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>취소</AlertDialogCancel>
                  <AlertDialogAction onClick={() => toast.success("임시 비밀번호를 발급했습니다. 사용자에게 전달해 주세요.")}>비밀번호 재설정</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            {u.loginId !== currentLoginId && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button type="button" variant="destructive" aria-label={`${u.loginId} 삭제`}>
                    삭제
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>사용자를 삭제할까요?</AlertDialogTitle>
                    <AlertDialogDescription>{u.loginId} 계정이 삭제되며 되돌릴 수 없습니다.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>취소</AlertDialogCancel>
                    <AlertDialogAction
                      variant="destructive"
                      onClick={() => {
                        setUsers((cur) => cur.filter((x) => x.loginId !== u.loginId));
                        toast.success("사용자를 삭제했습니다.");
                      }}
                    >
                      사용자 삭제
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </>
        )}
      />
    </div>
  );
}
