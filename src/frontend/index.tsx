import {
  useShell,
  type TermixApp,
  type ShellController,
} from "@termix-ssh/plugin-sdk/frontend";
import {
  ShellConfirmCapture,
  SurfaceScope,
  TabStage,
  LookSettings,
  resolveConnectionOrigin,
} from "@termix-ssh/plugin-sdk/ui";
import { Desktop } from "./Desktop";
import type { Result } from "../files";
import "./desktop.css";
import "./display.css";

function Connected({ shell, app }: { shell: ShellController; app: TermixApp }) {
  const types = shell.registries.useTabTypes();
  const desktop = shell.env.isElectron
    ? (
        window as Window & {
          ssh95Desktop?: {
            quit: () => Promise<void>;
            idleSeconds: () => Promise<number>;
          };
        }
      ).ssh95Desktop
    : undefined;
  return (
    <Desktop
      hosts={shell.hosts.list.filter(
        (host) =>
          (!host.connectionType || host.connectionType === "ssh") &&
          host.enableSsh !== false,
      )}
      loading={shell.hosts.loading}
      reload={shell.hosts.reload}
      lookup={async (host, path, action) => {
        const origin = await resolveConnectionOrigin({
          connectionOrigin: host.connectionOrigin,
        });
        const response = await app
          .apiFor(origin)
          .post<Result>("/browse", { hostId: Number(host.id), path, action });
        return response.data;
      }}
      available={(name) => types.some((t) => t.id === name)}
      launch={(name, host, data) =>
        shell.actions.openTab(host, name, {
          data,
          forceNewTab: name === "files" && !!data,
        })
      }
      sessions={shell.tabs.topLevel
        .filter((t) => t.type !== "dashboard")
        .map((t) => ({
          id: t.id,
          label: t.customLabel || t.label || t.host?.name || t.type,
          type: t.type,
        }))}
      active={shell.tabs.activeId}
      select={shell.tabs.setActive}
      close={shell.tabs.close}
      plugins={() => shell.tabs.openSingleton("plugins")}
      desktop={shell.env.isElectron}
      quit={desktop?.quit}
      idleSeconds={desktop?.idleSeconds}
      newHost={
        types.some((t) => t.id === "host-manager")
          ? () => {
              if (shell.actions.openHostEditor) shell.actions.openHostEditor();
              else shell.tabs.openSingleton("host-manager");
            }
          : undefined
      }
      manage={
        types.some((t) => t.id === "host-manager")
          ? () => shell.tabs.openSingleton("host-manager")
          : undefined
      }
      preferences={
        types.some((t) => t.id === "settings")
          ? () => shell.tabs.openSingleton("settings")
          : undefined
      }
      logout={() => shell.logout({ manual: true })}
      palette={shell.palette.isOpen}
      dismiss={shell.palette.close}
      stage={
        <SurfaceScope kind="tab">
          <ShellConfirmCapture />
          <TabStage />
        </SurfaceScope>
      }
      settings={<LookSettings isAdmin={shell.env.user.isAdmin} />}
    />
  );
}
export function activate(app: TermixApp) {
  function Layout() {
    const shell = useShell();
    return shell ? <Connected shell={shell} app={app} /> : null;
  }
  app.registerLayout({
    id: "ssh95",
    label: "layout.name",
    component: Layout,
    mobileComponent: Layout,
  });
}
export function deactivate() {}
