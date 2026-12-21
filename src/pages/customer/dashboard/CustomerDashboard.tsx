import { Link } from "react-router";
import {
  Package,
  Truck,
  CheckCircle2,
  Wallet,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  MapPin,
  Search,
} from "lucide-react";
import { useGetCustomerStatsQuery } from "@/redux/features/stats/stats.api";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import DashboardSkeleton from "@/components/shared/skeletons/DashboardSkeleton";

interface RecentActivityItem {
  _id: string;
  trackingId: string;
  currentStatus: string;
  fee: number;
  direction: "outgoing" | "incoming";
  counterpartyName: string;
  destination: string;
  updatedAt: string;
}

export default function CustomerDashboard() {
  const { user } = useAuth();
  const { data, isLoading, isError } = useGetCustomerStatsQuery();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const stats = data?.data;
  const outgoing = stats?.outgoing || {
    total: 0,
    active: 0,
    delivered: 0,
    totalSpent: 0,
  };
  const incoming = stats?.incoming || {
    total: 0,
    active: 0,
    delivered: 0,
    awaitingDelivery: 0,
  };
  const recentActivity: RecentActivityItem[] = stats?.recentActivity || [];

  return (
    <div className="space-y-6">
      {/* Header & Primary Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Welcome back, {user?.name || "Customer"}
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage outgoing shipments, track incoming parcels, and organize your
            saved addresses from one unified workspace.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/track-parcel">
              <Search className="mr-1.5 h-4 w-4" />
              Track Parcel
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link to="/customer/dashboard/book-parcel">
              <Plus className="mr-1.5 h-4 w-4" />
              Send a Parcel
            </Link>
          </Button>
        </div>
      </div>

      {isError && (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardContent className="py-4 text-sm text-destructive">
            Unable to load your shipment overview right now. Please refresh or
            try again shortly.
          </CardContent>
        </Card>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Outgoing
            </CardTitle>
            <ArrowUpRight className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{outgoing.active}</div>
            <p className="mt-1 text-xs text-muted-foreground">
              {outgoing.total} total sent · {outgoing.delivered} delivered
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Incoming Parcels
            </CardTitle>
            <ArrowDownLeft className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{incoming.active}</div>
            <p className="mt-1 text-xs text-muted-foreground">
              {incoming.awaitingDelivery} out for delivery · {incoming.total}{" "}
              total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completed Deliveries
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {outgoing.delivered + incoming.delivered}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Sent & received combined
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Shipping Spend
            </CardTitle>
            <Wallet className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              BDT {Number(outgoing.totalSpent || 0).toLocaleString()}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Non-cancelled outgoing shipments
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Shortcuts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Link
          to="/customer/dashboard/parcels"
          className="flex items-center justify-between gap-3 rounded-xl border bg-card p-4 transition-colors hover:bg-muted/40"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="shrink-0 rounded-lg bg-primary/10 p-2 text-primary">
              <Package className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold">My Shipments</p>
              <p className="text-xs text-muted-foreground">
                View & manage parcels you sent
              </p>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
        </Link>

        <Link
          to="/customer/dashboard/incoming-parcels"
          className="flex items-center justify-between gap-3 rounded-xl border bg-card p-4 transition-colors hover:bg-muted/40"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="shrink-0 rounded-lg bg-emerald-500/10 p-2 text-emerald-600">
              <Truck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold">Incoming Parcels</p>
              <p className="text-xs text-muted-foreground">
                Track deliveries on the way to you
              </p>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
        </Link>

        <Link
          to="/customer/dashboard/addresses"
          className="flex items-center justify-between gap-3 rounded-xl border bg-card p-4 transition-colors hover:bg-muted/40"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="shrink-0 rounded-lg bg-amber-500/10 p-2 text-amber-600">
              <MapPin className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold">Address Book</p>
              <p className="text-xs text-muted-foreground">
                Saved pickup & recipient addresses
              </p>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
        </Link>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Recent Shipment Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentActivity.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              No shipments yet. Create your first parcel booking to see live
              updates here.
            </div>
          ) : (
            <div className="divide-y">
              {recentActivity.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <Badge
                      variant={
                        item.direction === "outgoing" ? "default" : "secondary"
                      }
                      className="capitalize"
                    >
                      {item.direction}
                    </Badge>
                    <div>
                      <p className="text-sm font-medium">
                        {item.trackingId} · {item.counterpartyName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.destination || "Destination recorded"} ·{" "}
                        {new Date(item.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-muted-foreground">
                      BDT {item.fee}
                    </span>
                    <Badge variant="outline" className="capitalize">
                      {item.currentStatus.replace(/_/g, " ")}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
