"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Editor from "@/components/admin/billing/Editor";
import { Loading } from "@/components/admin/ui";

function Inner() {
  const p = useSearchParams();
  return <Editor kind={p.get("kind") === "invoice" ? "invoice" : "quote"} enquiryId={p.get("enquiry") || undefined} />;
}
export default function NewDoc() {
  return <Suspense fallback={<Loading />}><Inner /></Suspense>;
}
