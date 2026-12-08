"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { validateFolderPath, validateHost, type SettingsTab } from "@/lib/settings";
import type { AllowedEntry } from "@/lib/types";
import { AllowedListPanel } from "./allowed-list-panel";

interface Props {
  hosts: AllowedEntry[];
  folders: AllowedEntry[];
  projectCountByFolder: Record<string, number>;
  initialTab: SettingsTab;
}

export function SettingsScreen({ hosts, folders, projectCountByFolder, initialTab }: Props) {
  const [tab, setTab] = useState<SettingsTab>(initialTab);

  // Bloom 10.4: 탭은 URL과 동기화(화면 이동 없이 주소만 갱신)
  function change(next: string) {
    setTab(next as SettingsTab);
    window.history.replaceState(null, "", next === "hosts" ? window.location.pathname : `?tab=${next}`);
  }

  return (
    <>
      <h1 className="text-2xl leading-[34px] font-bold">설정</h1>
      <Tabs value={tab} onValueChange={change}>
        <TabsList variant="line" aria-label="설정 분류">
          <TabsTrigger value="hosts">점검 허용 호스트</TabsTrigger>
          <TabsTrigger value="folders">점검 허용 폴더</TabsTrigger>
        </TabsList>
        <TabsContent value="hosts" className="pt-4">
          <AllowedListPanel kind="host" initial={hosts} validate={validateHost} />
        </TabsContent>
        <TabsContent value="folders" className="pt-4">
          <AllowedListPanel
            kind="folder"
            initial={folders}
            validate={validateFolderPath}
            deleteNote={(entry) => {
              const n = projectCountByFolder[entry.value] ?? 0;
              return n > 0 ? `이 폴더를 쓰는 프로젝트 ${n}개는 점검할 수 없게 됩니다.` : null;
            }}
          />
        </TabsContent>
      </Tabs>
    </>
  );
}
