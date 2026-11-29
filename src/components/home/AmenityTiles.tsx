import AmenityIcon from "../ui/AmenityIcon";
import type { Amenity } from "@/config/site";
import { Tr } from "../i18n/LangProvider";

export default function AmenityTiles({ items }: { items: Amenity[] }) {
  return (
    <div className="amg">
      {items.map((a, i) => (
        <div key={a.key} className="amc rv" style={{ "--d": i % 4 } as React.CSSProperties}>
          <span><AmenityIcon name={a.icon} className="" /></span>
          <b><Tr k={`am_${a.key}`}>{a.label}</Tr></b>
        </div>
      ))}
    </div>
  );
}
