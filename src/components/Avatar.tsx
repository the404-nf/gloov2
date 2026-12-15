import { Icon } from "./Icon.tsx";
import "./avatar.css";

export type Person = { name: string; color: string; agent?: boolean };

export function Avatar({ person, size = 24 }: { person: Person; size?: number }) {
  return (
    <span className="g-av" data-agent={person.agent || undefined} title={person.name}
      style={{ width: size, height: size, background: person.agent ? undefined : person.color }}>
      {person.agent ? <Icon name="agent" size={14} /> : person.name[0]}
    </span>
  );
}
