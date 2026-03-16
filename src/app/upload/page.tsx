import { AppShell } from "@/components/app-shell";
import { UploadClient } from "@/components/upload-client";

export default function UploadPage() {
  return (
    <AppShell
      title="only1page.app"
      subtitle="Upload up to 5 files → enforce one-page, provenance-linked bullets."
    >
      <UploadClient />
    </AppShell>
  );
}

