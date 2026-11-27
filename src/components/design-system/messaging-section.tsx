import { CheckCircleIcon, FolderIcon } from "@phosphor-icons/react";
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment";
import { Bubble, BubbleContent, BubbleGroup } from "@/components/ui/bubble";
import {
  Message,
  MessageContent,
  MessageGroup,
  MessageHeader,
} from "@/components/ui/message";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";
import { Section, Subsection } from "./section";

export function MessagingSection() {
  return (
    <Section
      id="ai"
      title="Messages, attachments & trace"
      description="Chat bubbles, file attachments, and execution traces."
    >
      <div className="grid gap-6 md:grid-cols-2">
        <Subsection title="Bubble & message" className="flex-col items-stretch">
          <BubbleGroup className="w-full">
            <Bubble align="start" variant="muted">
              <BubbleContent>
                Hey — can you review the new tokens?
              </BubbleContent>
            </Bubble>
            <Bubble align="end" variant="default">
              <BubbleContent>On it. Checking contrast now.</BubbleContent>
            </Bubble>
            <Bubble align="start" variant="tinted">
              <BubbleContent>
                All pairs pass WCAG AA across pine & sage.
              </BubbleContent>
            </Bubble>
          </BubbleGroup>
          <MessageGroup className="w-full">
            <Message>
              <MessageContent>
                <MessageHeader>Assistant · just now</MessageHeader>
                <p className="px-3 text-sm leading-relaxed">
                  Message component for AI chat threads.
                </p>
              </MessageContent>
            </Message>
          </MessageGroup>
        </Subsection>
        <Subsection
          title="Attachment & trace"
          className="flex-col items-stretch"
        >
          <Attachment className="w-full">
            <AttachmentMedia>
              <FolderIcon className="size-4" />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>tokens.json</AttachmentTitle>
              <AttachmentDescription>2.4 KB</AttachmentDescription>
            </AttachmentContent>
          </Attachment>
          <Trace className="w-full border border-border-strong bg-card p-3.5">
            <TraceLine>
              <TraceIcon>
                <CheckCircleIcon className="text-success" />
              </TraceIcon>
              <TraceTitle>Build completed</TraceTitle>
              <TraceDescription>42 files generated</TraceDescription>
            </TraceLine>
            <TraceCollapsible>
              <TraceCollapsibleTrigger>
                <TraceLine status="running">
                  <TraceTitle>Validating contrast</TraceTitle>
                  <TraceDescription>12 pairs</TraceDescription>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                Pine-800 on Sage-50: 6.6:1 · Sage-700 on Sage-0: 7.3:1
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace>
        </Subsection>
      </div>
    </Section>
  );
}
