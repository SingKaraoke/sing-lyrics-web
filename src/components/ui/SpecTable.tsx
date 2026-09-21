import DataTable, { TABLE_COLUMN_RULE, TABLE_ROW_RULE } from "./DataTable";

export interface Spec {
  label: string;
  value: string;
  sub: string;
}

/**
 * Shared by StatsStrip (homepage) and StatsPage (/stats) so every number on
 * the site renders through the exact same table markup: mono lowercase
 * column headers, one wide row of big numbers that transposes to label/value
 * rows below lg.
 */
export default function SpecTable({ specs, caption }: { specs: Spec[]; caption: string }) {
  return (
    <DataTable className="table-fixed" caption={caption}>
      <thead>
        <tr>
          {specs.map((spec) => (
            <th
              key={spec.label}
              scope="col"
              className={`max-lg:hidden border-r ${TABLE_COLUMN_RULE} px-4 pt-6 pb-2 text-left align-bottom font-normal last:border-r-0 sm:px-6`}
            >
              <span className="block font-mono text-[11px] tracking-widest text-zinc-500 uppercase">
                {spec.label}
              </span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr className={`max-lg:hidden border-t ${TABLE_ROW_RULE}`}>
          {specs.map((spec) => (
            <td
              key={spec.label}
              className={`border-r ${TABLE_COLUMN_RULE} px-4 pt-5 pb-6 align-top tabular-nums last:border-r-0 sm:px-6`}
            >
              <span className="block text-2xl font-bold text-white sm:text-3xl">{spec.value}</span>
              <span className="mt-2 block text-xs text-zinc-500">{spec.sub}</span>
            </td>
          ))}
        </tr>

        {specs.map((spec) => (
          <tr key={spec.label} className="border-t border-rule lg:hidden">
            <th scope="row" className="px-4 py-4 text-left align-top font-normal">
              <span className="block font-mono text-[11px] tracking-widest text-zinc-500 uppercase">
                {spec.label}
              </span>
            </th>
            <td className="px-4 py-4 text-right align-top tabular-nums">
              <span className="block text-xl font-bold text-white">{spec.value}</span>
              <span className="mt-1 block text-xs text-zinc-500">{spec.sub}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </DataTable>
  );
}
