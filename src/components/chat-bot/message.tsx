import clsx from "clsx";
import type { ComponentProps } from "react";

interface Message extends ComponentProps<"div"> {
  message: string;
  loading: boolean;
  sender: "human" | "assistant";
}

export default function Message({
  message,
  loading,
  sender,
  className,
  ...props
}: Message) {
  return (
    <div
      className={clsx(
        "flex w-full",
        sender === "human" && "justify-end",
        className,
      )}
      {...props}
    >
      <div
        className={clsx(
          "w-fit max-w-[90%] rounded-2xl px-4 py-3 mt-4",
          "text-sm leading-relaxed",
          sender === "human"
            ? "bg-primary text-primary-foreground"
            : "bg-gray-100 text-gray-900",
          loading && "animate-pulse",
        )}
      >
        {loading && !message && (
          <div className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-current animate-bounce" />
            <span className="h-2 w-2 rounded-full bg-current animate-bounce [animation-delay:150ms]" />
            <span className="h-2 w-2 rounded-full bg-current animate-bounce [animation-delay:300ms]" />
          </div>
        )}

        {message && <p>{message}</p>}
      </div>
    </div>
  );
}
