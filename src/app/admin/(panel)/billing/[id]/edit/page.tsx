"use client";
import Editor from "@/components/admin/billing/Editor";

export default function EditDoc({ params }: { params: { id: string } }) {
  return <Editor kind="quote" id={params.id} />;
}
