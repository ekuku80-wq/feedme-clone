import { SettingsView } from "@/features/profile";

export default function Page() {
  return (
    <div className="flex w-full flex-1 justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <SettingsView />
      </div>
    </div>
  );
}
