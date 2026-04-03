import { Settings } from "lucide-react";

export const metadata = { title: "설정" };

export default function SettingsPage() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-8">
      <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
        <Settings className="w-7 h-7 text-muted-foreground" />
      </div>
      <div>
        <h1 className="text-lg font-semibold">설정</h1>
        <p className="text-sm text-muted-foreground mt-1">준비 중입니다.</p>
      </div>
    </div>
  );
}
