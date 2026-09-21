import type { ReactNode } from "react";

interface CodeBlockProps {
  children: string;
}

const JSON_TOKEN_RE = /("(?:\\.|[^"\\])*"(?:\s*:)?|-?\d+\.?\d*(?:[eE][+-]?\d+)?|\btrue\b|\bfalse\b|\bnull\b|[{}[\],:])/g;
const BASH_TOKEN_RE = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\s-{1,2}[\w-]+|\bcurl\b)/g;

/** Tokenizes with a regex and maps each match to a colored span - no dangerouslySetInnerHTML, so there's no HTML-injection surface even though this content is always our own static docs strings. */
function tokenize(code: string, re: RegExp, classify: (token: string) => string | null): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  re.lastIndex = 0;
  while ((match = re.exec(code))) {
    if (match.index > lastIndex) nodes.push(code.slice(lastIndex, match.index));
    const token = match[0];
    const className = classify(token);
    nodes.push(
      className ? (
        <span key={key++} className={className}>
          {token}
        </span>
      ) : (
        token
      ),
    );
    lastIndex = match.index + token.length;
  }
  if (lastIndex < code.length) nodes.push(code.slice(lastIndex));
  return nodes;
}

function highlightJson(code: string) {
  return tokenize(code, JSON_TOKEN_RE, (token) => {
    if (token.startsWith('"')) return /:\s*$/.test(token) ? "text-sky-300" : "text-emerald-300";
    if (/^(true|false|null)$/.test(token)) return "text-fuchsia-300";
    if (/^-?\d/.test(token)) return "text-amber-300";
    return "text-zinc-600";
  });
}

function highlightBash(code: string) {
  return tokenize(code, BASH_TOKEN_RE, (token) => {
    if (token === "curl") return "text-sky-300 font-semibold";
    if (/^\s?["']/.test(token)) return "text-emerald-300";
    if (/^\s?-/.test(token)) return "text-amber-300";
    return null;
  });
}

export default function CodeBlock({ children }: CodeBlockProps) {
  const trimmed = children.trimStart();
  const isJson = trimmed.startsWith("{") || trimmed.startsWith("[");
  const content = isJson ? highlightJson(children) : highlightBash(children);

  return (
    <pre className="overflow-x-auto rounded-xl border border-rule bg-zinc-950 p-4 text-sm text-zinc-300">
      <code className="font-mono">{content}</code>
    </pre>
  );
}

