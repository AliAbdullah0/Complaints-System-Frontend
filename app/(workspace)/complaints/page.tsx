import { Suspense } from "react";
import ComplaintsContent from "./ComplaintsContent";

export default function ComplaintsPage() {
  return (
    <Suspense fallback={<div className="pn ld" style={{ height: 200, borderRadius: 10 }} />}>
      <ComplaintsContent />
    </Suspense>
  );
}
