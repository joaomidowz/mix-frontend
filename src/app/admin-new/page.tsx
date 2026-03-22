import { redirect } from "next/navigation";
import { IpServer, LobbyPlayer, MatchWithPlayers } from "@/app/types/index";
import { getAllPlayers, getGlobalHistory } from "@/lib/data-fetchers";
import { AdminNewClient } from "@/components/admin/admin-new-client";
import { getFrontendSession } from "@/lib/frontend-session";
import { fetchBackendJsonOrDefault } from "@/lib/backend-api";
import { headers } from "next/headers";

export const dynamic = 'force-dynamic';

export default async function AdminNewPage() {
    const session = await getFrontendSession();
    if (!session.authenticated || !session.user?.id) redirect("/");

    if (!session.user.isAdmin) redirect("/");

    const headerStore = await headers();
    const cookie = headerStore.get("cookie") ?? "";

    const [history, allPlayers, adminData] = await Promise.all([
        getGlobalHistory(30),
        getAllPlayers(),
        fetchBackendJsonOrDefault<{
            queue: LobbyPlayer[];
            matches: MatchWithPlayers[];
            autoQueueEnabled: boolean;
            servers: IpServer[];
        }>(
            "/admin/updates",
            {
                queue: [],
                matches: [],
                autoQueueEnabled: false,
                servers: []
            },
            {
                headers: {
                    Cookie: cookie
                }
            }
        )
    ]);

    return (
        <AdminNewClient
            currentAdminId={session.user.id}
            operatorName={session.user.name}
            history={history}
            players={allPlayers}
            initialData={{
                queue: adminData.queue,
                matches: adminData.matches,
                autoQueueEnabled: adminData.autoQueueEnabled,
                servers: adminData.servers
            }}
        />
    );
}
