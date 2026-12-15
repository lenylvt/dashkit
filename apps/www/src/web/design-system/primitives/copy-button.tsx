import { CheckIcon, CopyIcon } from "../foundations/icons";
import { useClipboard } from "../foundations/use-clipboard";
import { IconButton } from "./icon-button";
import { IconSwap } from "./icon-swap";
import { LiveRegion } from "./live-region";
import { useToast } from "./toast";
import { Tooltip } from "./tooltip";

type CopyButtonProps = {
  /** The text put on the clipboard. */
  value: string;
  /** What gets copied, such as "Copy link". */
  label: string;
  className?: string;
};

/**
 * Copies a value at the click and confirms in place: the copy icon swaps to a check, the tooltip
 * says "Copied", a status region announces it. No toast, no dialog: the change is the answer.
 */
export function CopyButton({ value, label, className }: CopyButtonProps) {
  const { copy: copyText, isCopied } = useClipboard();
  const toast = useToast();

  const copy = async () => {
    if (!(await copyText(value))) {
      toast.show({
        title: "Couldn’t copy",
        description: "Your browser blocked the clipboard.",
        type: "error",
        action: { label: "Retry", onClick: () => void copy() },
      });
    }
  };

  return (
    <>
      <Tooltip label={isCopied ? "Copied" : label}>
        <IconButton
          label={label}
          className={className}
          onClick={() => void copy()}
          icon={
            <IconSwap icon={isCopied ? CheckIcon : CopyIcon} state={isCopied ? "copied" : "idle"} />
          }
        />
      </Tooltip>
      <LiveRegion>{isCopied ? "Copied to clipboard" : ""}</LiveRegion>
    </>
  );
}
