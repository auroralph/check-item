import React from 'react';

interface MarkdownViewProps {
  content: string;
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px] text-slate-800"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      return (
        <em key={idx} className="italic text-slate-700">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

export const MarkdownView: React.FC<MarkdownViewProps> = ({ content }) => {
  const lines = content.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];
  let listType: 'ul' | 'ol' | null = null;
  let paragraphLines: string[] = [];

  const flushParagraph = (keyPrefix: string) => {
    if (paragraphLines.length === 0) return;
    const joined = paragraphLines.join(' ').trim();
    if (joined) {
      blocks.push(
        <p key={`${keyPrefix}-p`} className="text-[15px] leading-7 text-slate-700">
          {renderInlineFormatting(joined)}
        </p>
      );
    }
    paragraphLines = [];
  };

  const flushList = (keyPrefix: string) => {
    if (listItems.length === 0 || !listType) return;
    if (listType === 'ul') {
      blocks.push(
        <ul
          key={`${keyPrefix}-ul`}
          className="list-disc space-y-1.5 pl-5 text-[15px] leading-7 text-slate-700"
        >
          {listItems.map((item, i) => (
            <li key={i}>{renderInlineFormatting(item)}</li>
          ))}
        </ul>
      );
    } else {
      blocks.push(
        <ol
          key={`${keyPrefix}-ol`}
          className="list-decimal space-y-1.5 pl-5 text-[15px] leading-7 text-slate-700"
        >
          {listItems.map((item, i) => (
            <li key={i}>{renderInlineFormatting(item)}</li>
          ))}
        </ol>
      );
    }
    listItems = [];
    listType = null;
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    const keyPrefix = `line-${index}`;

    if (!line) {
      flushParagraph(keyPrefix);
      flushList(keyPrefix);
      return;
    }

    if (/^[-*_]{3,}$/.test(line)) {
      flushParagraph(keyPrefix);
      flushList(keyPrefix);
      blocks.push(
        <hr key={`${keyPrefix}-hr`} className="my-4 border-t border-slate-200" />
      );
      return;
    }

    if (line.startsWith('### ')) {
      flushParagraph(keyPrefix);
      flushList(keyPrefix);
      blocks.push(
        <h3
          key={`${keyPrefix}-h3`}
          className="mt-5 mb-2 font-display text-base font-semibold text-slate-900 first:mt-0"
        >
          {renderInlineFormatting(line.slice(4))}
        </h3>
      );
      return;
    }

    if (line.startsWith('## ')) {
      flushParagraph(keyPrefix);
      flushList(keyPrefix);
      blocks.push(
        <h2
          key={`${keyPrefix}-h2`}
          className="mt-6 mb-2 font-display text-lg font-semibold text-slate-900 first:mt-0"
        >
          {renderInlineFormatting(line.slice(3))}
        </h2>
      );
      return;
    }

    if (line.startsWith('# ')) {
      flushParagraph(keyPrefix);
      flushList(keyPrefix);
      blocks.push(
        <h2
          key={`${keyPrefix}-h1`}
          className="mt-6 mb-2 font-display text-xl font-semibold text-slate-900 first:mt-0"
        >
          {renderInlineFormatting(line.slice(2))}
        </h2>
      );
      return;
    }

    const bulletMatch = line.match(/^[-*]\s+(.+)$/);
    if (bulletMatch) {
      flushParagraph(keyPrefix);
      if (listType === 'ol') flushList(keyPrefix);
      listType = 'ul';
      listItems.push(bulletMatch[1]);
      return;
    }

    const orderedMatch = line.match(/^\d+\.\s+(.+)$/);
    if (orderedMatch) {
      flushParagraph(keyPrefix);
      if (listType === 'ul') flushList(keyPrefix);
      listType = 'ol';
      listItems.push(orderedMatch[1]);
      return;
    }

    flushList(keyPrefix);
    paragraphLines.push(line);
  });

  flushParagraph('end');
  flushList('end');

  return <div className="space-y-3">{blocks}</div>;
};
