import type { PluginHostRecord } from "@termix-ssh/plugin-sdk/frontend";
import type { ReactNode } from "react";
import type { BrowseRequest, Result } from "../files";
export type Host = PluginHostRecord;
export type AppId = "terminal" | "files" | "docker";
export type Session = { id: string; type: string; label: string };
export interface Bridge {
  hosts: Host[];
  loading: boolean;
  reload: () => void;
  lookup: (
    host: Host,
    path: string,
    action: BrowseRequest["action"],
  ) => Promise<Result>;
  launch: (app: AppId, host: Host, data?: Record<string, string>) => void;
  available: (app: AppId) => boolean;
  sessions: Session[];
  active: string;
  select: (id: string) => void;
  close: (id: string) => void;
  plugins: () => void;
  newHost?: () => void;
  manage?: () => void;
  preferences?: () => void;
  desktop?: boolean;
  quit?: () => Promise<void>;
  idleSeconds?: () => Promise<number>;
  logout: () => void;
  stage: ReactNode;
  settings: ReactNode;
  palette: boolean;
  dismiss: () => void;
  demo?: boolean;
}
export function label(host: Host) {
  return host.name || host.ip;
}
