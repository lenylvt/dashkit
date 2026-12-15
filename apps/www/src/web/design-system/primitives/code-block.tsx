import { cn } from "../foundations/cn";
import { CopyButton } from "./copy-button";

type CodeBlockProps = {
  /** What to show and copy, as typed: a command, a snippet, a key. */
  code: string;
  /** Names what the button copies, such as "Copy command". */
  copyLabel: string;
  className?: string;
};

/**
 * Code to read and copy: a command or a short snippet in mono, scrolling sideways when long, with a
 * CopyButton on the right. For code inside rendered markdown, `.typeset` styles `<pre>` already.
 */
export function CodeBlock({ code, copyLabel, className }: CodeBlockProps) {
  return (
    // Concentric with the copy button: radius-md = the button's radius-sm + the 1 (4px) inset.
    <div className={cn("flex items-start gap-2 rounded-md bg-fill py-1 ps-3 pe-1", className)}>
      {/* Code reads left to right in every language. */}
      <pre
        dir="ltr"
        className="min-w-0 flex-1 overflow-x-auto py-2 font-mono text-caption text-primary-foreground"
      >
        <code>{code}</code>
      </pre>
      <CopyButton value={code} label={copyLabel} />
    </div>
  );
}
