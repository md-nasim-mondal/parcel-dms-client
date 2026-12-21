import { ShieldCheck, Users, Package, AlertTriangle, Activity } from "lucide-react";
import { useGetSuperAdminOversightQuery } from "@/redux/features/stats/stats.api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import DashboardSkeleton from "@/components/shared/skeletons/DashboardSkeleton";

interface AdminAccount {
  _id: string;
  name: string;
  email: string;
  role: string;
  isActive: string;
  isVerified: boolean;
}

interface AuditEvent {
  _id: string;
  trackingId: string;
  status: string;
  note?: string;
  location?: string;
  timestamp: string;
}

export default function SuperAdminOversight() {
  const { data, isLoading, isError } = useGetSuperAdminOversightQuery();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const oversight = data?.data;
  const usersByRole: Record<string, number> = oversight?.usersByRole || {};
  const admins: AdminAccount[] = oversight?.admins || [];
  const securitySummary = oversight?.securitySummary || {
    blockedUsersCount: 0,
    migratedUsersCount: 0,
    legacyRoleUsersCount: 0,
  };
  const parcelSummary = oversight?.parcelSummary || {
    totalParcels: 0,
    activeParcels: 0,
    deliveredParcels: 0,
    failedOrReturnedParcels: 0,
  };
  const recentAuditEvents: AuditEvent[] = oversight?.recentAuditEvents || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <ShieldCheck className="h-6 w-6 text-primary" />
          Super Admin System Oversight
        </h1>
        <p className="text-sm text-muted-foreground">
          Platform-wide role distribution, administrator governance, migration
          health, and recent operational audit events.
        </p>
      </div>

      {isError && (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardContent className="py-4 text-sm text-destructive">
            Unable to load Super Admin oversight data.
          </CardContent>
        </Card>
      )}

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Customers
            </CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(usersByRole.customer || 0) +
                (usersByRole.sender || 0) +
                (usersByRole.receiver || 0)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Legacy unmigrated: {securitySummary.legacyRoleUsersCount} ·
              Migrated: {securitySummary.migratedUsersCount}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Fleet & Staff
            </CardTitle>
            <Users className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(usersByRole.delivery_personnel || 0) +
                (usersByRole.admin || 0) +
                (usersByRole.super_admin || 0)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {usersByRole.delivery_personnel || 0} couriers ·{" "}
              {usersByRole.admin || 0} admins
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Platform Parcels
            </CardTitle>
            <Package className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {parcelSummary.totalParcels}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {parcelSummary.activeParcels} active ·{" "}
              {parcelSummary.deliveredParcels} delivered
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Security & Exceptions
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {securitySummary.blockedUsersCount} blocked
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {parcelSummary.failedOrReturnedParcels} failed/returned parcels
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Admin Accounts & Audit Log */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Admin & Super Admin Accounts ({admins.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {admins.map((admin) => (
                <div
                  key={admin._id}
                  className="flex items-center justify-between py-2.5"
                >
                  <div>
                    <p className="text-sm font-medium">{admin.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {admin.email}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        admin.role === "super_admin" ? "default" : "secondary"
                      }
                    >
                      {admin.role}
                    </Badge>
                    <Badge variant="outline">{admin.isActive}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="h-4 w-4 text-primary" />
              Recent Parcel Audit Events
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentAuditEvents.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No audit events recorded yet.
              </p>
            ) : (
              <div className="divide-y">
                {recentAuditEvents.map((ev, idx) => (
                  <div
                    key={`${ev._id}-${idx}`}
                    className="flex items-start justify-between gap-3 py-2.5"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {ev.trackingId} ·{" "}
                        <span className="capitalize">
                          {ev.status.replace(/_/g, " ")}
                        </span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {ev.note || ev.location || "Status transition logged"}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {ev.timestamp
                        ? new Date(ev.timestamp).toLocaleDateString()
                        : "—"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
