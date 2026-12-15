import { useState } from "react";
import { Icon } from "../components/Icon.tsx";
import { MenuItem, MenuSep, Popover } from "../components/Popover.tsx";
import { useToast } from "../components/Toast.tsx";
import { dis, org } from "../data/elos.ts";
import { go } from "../lib/router.ts";
import { RodaSquare } from "../roda/Logo.tsx";

/** The name at the top of the sidebar. It opens the switcher: Ginga home, then each design infrastructure with your role. */
export function OrgSwitcher({ here }: { here: "org" | "roda" }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <div className="rel">
      <button className="switch" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        {here === "org"
          ? <><span className="logo logo-org">{org.name[0]}</span><span className="switch-t"><b>{org.name}</b></span></>
          : <><RodaSquare />
            <span className="switch-t"><small>{org.name}</small><b>Roda</b></span></>}
        <Icon name="updown" />
      </button>
      <Popover open={open} onClose={close} align="stretch">
        <MenuItem selected={here === "org"} onSelect={() => { close(); go("/org"); }}><Icon name="home" />{org.name} home</MenuItem>
        <MenuSep />
        {dis.map((d) => (
          <MenuItem key={d.id} selected={here === d.id} meta={d.role} onSelect={() => { close(); if (d.route) go(d.route); else toast(`${d.name} is not built in the prototype`); }}>
            {d.id === "roda" ? <RodaSquare small /> : <span className="logo logo-sm" style={{ background: d.color }} />}{d.name}
          </MenuItem>
        ))}
      </Popover>
    </div>
  );
}
