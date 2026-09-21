/** Column separators: stable structure, so they take the heavier rule. */
export const TABLE_COLUMN_RULE = "border-rule-strong";
/** Row separators: data, so they take the hairline. */
export const TABLE_ROW_RULE = "border-rule";

interface DataTableProps {
  /** Visually hidden, required - a table without a caption tells a screen reader nothing about what it holds. */
  caption: string;
  className?: string;
  children: React.ReactNode;
}

/** The shared shell for the site's data tables - tablepro.app's `ui/data-table.tsx`. */
export default function DataTable({ caption, className, children }: DataTableProps) {
  return (
    <table className={`w-full border-collapse ${className ?? ""}`}>
      <caption className="sr-only">{caption}</caption>
      {children}
    </table>
  );
}
