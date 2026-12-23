import Markdown from "react-markdown";
import remarkCjkFriendly from "remark-cjk-friendly";
import remarkGfm from "remark-gfm";
import type { ChatTurn } from "../api/types";
import { cn } from "@/lib/utils";

const markdownStyle = cn(
  "space-y-3 break-words",
  "[&_:is(h1,h2,h3,h4,h5,h6)]:font-bold [&_:is(h1,h2)]:text-base",
  "[&_p]:whitespace-pre-line",
  "[&_ul]:list-disc [&_ol]:list-decimal [&_:is(ul,ol)]:space-y-1 [&_:is(ul,ol)]:pl-5",
  "[&_li>:is(ul,ol)]:mt-1 [&_li>p+p]:mt-1",
  "[&_hr]:border-border [&_a]:underline",
  "[&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-3",
  "[&_code]:rounded [&_code]:bg-muted [&_code]:px-1",
  "[&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-3 [&_pre_code]:p-0",
  "[&_table]:block [&_table]:overflow-x-auto [&_:is(th,td)]:border [&_:is(th,td)]:border-border [&_:is(th,td)]:px-2 [&_:is(th,td)]:py-1",
);

function AssistantMarkdown({ content }: { content: string }) {
  return (
    <div className={markdownStyle}>
      <Markdown
        // "1~2개"의 물결표가 취소선이 되지 않도록 ~~만 취소선으로 본다.
        remarkPlugins={[[remarkGfm, { singleTilde: false }], remarkCjkFriendly]}
        // AI 답변이 외부 이미지를 불러오지 못하게 한다.
        disallowedElements={["img"]}
        components={{
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {content}
      </Markdown>
    </div>
  );
}

export function MessageBubble({ message }: { message: ChatTurn }) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "min-w-0 max-w-[min(720px,88%)] rounded-xl border px-4 py-3 text-sm leading-6",
          isUser
            ? "whitespace-pre-wrap border-primary bg-primary text-primary-foreground"
            : "border-border bg-card text-foreground",
        )}
      >
        {message.content ? (
          isUser ? message.content : <AssistantMarkdown content={message.content} />
        ) : (
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <span className="size-1.5 animate-pulse rounded-full bg-current" />
            <span className="size-1.5 animate-pulse rounded-full bg-current [animation-delay:120ms]" />
            <span className="size-1.5 animate-pulse rounded-full bg-current [animation-delay:240ms]" />
          </span>
        )}
      </div>
    </div>
  );
}
