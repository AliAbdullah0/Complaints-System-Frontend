import type { Metadata } from "next";
import LandingPage from "@/components/LandingPage";
import "./landing.css";

export const metadata: Metadata = {
  title: "Resolve — Campus Complaint Intelligence",
  description:
    "Turn campus complaints into fast, transparent resolutions with dedicated student & staff portals, department analytics, and Gemini AI triage.",
};

export default function Home() {
  return <LandingPage />;
}
