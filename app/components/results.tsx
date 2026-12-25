import type { Item } from "../interactive-projects";

export default function Results({ results }: { results: NonNullable<Item["results"]> }) {
  return <dl>{results.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}
