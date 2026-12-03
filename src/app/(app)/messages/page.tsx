"use client";

import { MessageCircle } from "lucide-react";
import { Card, EmptyState } from "@/components/ui/primitives";

/** Desktop placeholder. On mobile the thread list is the whole page. */
export default function MessagesIndex() {
  return (
    <Card className="flex h-[calc(100dvh-8rem)] items-center justify-center">
      <EmptyState icon={<MessageCircle />} title="Select a conversation" body="Pick a thread on the left, or message a connection from your network." />
    </Card>
  );
}
