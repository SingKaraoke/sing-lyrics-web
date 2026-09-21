interface Param {
  name: string;
  type: string;
  description: string;
}

interface ParamTableProps {
  params: Param[];
}

export default function ParamTable({ params }: ParamTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-zinc-800 bg-zinc-950 text-zinc-400">
            <th className="px-4 py-2.5 font-medium">Parameter</th>
            <th className="px-4 py-2.5 font-medium">Type</th>
            <th className="px-4 py-2.5 font-medium">Description</th>
          </tr>
        </thead>
        <tbody>
          {params.map((p, i) => (
            <tr key={p.name} className={i !== params.length - 1 ? "border-b border-white/8" : ""}>
              <td className="px-4 py-2.5 font-mono text-accent">{p.name}</td>
              <td className="px-4 py-2.5 text-zinc-400">{p.type}</td>
              <td className="px-4 py-2.5 text-zinc-300">{p.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
