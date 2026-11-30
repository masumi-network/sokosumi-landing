import type { Metadata } from "next";
import { LandingPage } from "@/components/LandingPage";
import { loadLanding } from "@/lib/landing";

export function generateMetadata(): Metadata {
  const { title, description } = loadLanding("network");
  return { title: { absolute: title }, description, alternates: { canonical: "/network" } };
}

export default function Page() {
  return <LandingPage page="network" />;
}
