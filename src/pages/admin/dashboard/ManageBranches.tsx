import { useState } from "react";
import { Building2, MapPin, Phone, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  useCreateBranchMutation,
  useGetBranchesQuery,
  useToggleBranchActiveMutation,
} from "@/redux/features/operations/operations.api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ManageBranches() {
  const { data, isLoading } = useGetBranchesQuery(true);
  const [createBranch, { isLoading: isCreating }] = useCreateBranchMutation();
  const [toggleActive] = useToggleBranchActiveMutation();

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [zone, setZone] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");

  const branches = data?.data || [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim() || !zone.trim() || !address.trim()) {
      toast.error("Name, Code, Zone, and Address are required.");
      return;
    }
    try {
      await createBranch({
        name: name.trim(),
        code: code.trim().toUpperCase(),
        zone: zone.trim(),
        address: address.trim(),
        phone: phone.trim() || undefined,
      }).unwrap();
      toast.success("Branch created and service zone synced!");
      setName("");
      setCode("");
      setZone("");
      setAddress("");
      setPhone("");
    } catch (err: unknown) {
      const errorObj = err as { data?: { message?: string } };
      toast.error(errorObj?.data?.message || "Failed to create branch.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <Building2 className="h-6 w-6 text-primary" />
          Branch & Hub Management
        </h1>
        <p className="text-sm text-muted-foreground">
          Create regional courier branches/hubs. Branch Managers and Delivery Personnel are scoped to their assigned branch.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Plus className="h-4 w-4 text-primary" />
              Create New Branch
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="branch-name">Branch Name</Label>
                <Input
                  id="branch-name"
                  placeholder="e.g. Rajshahi Hub"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="branch-code">Branch Code</Label>
                  <Input
                    id="branch-code"
                    placeholder="RAJ-1"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="branch-zone">Service Zone</Label>
                  <Input
                    id="branch-zone"
                    placeholder="Rajshahi"
                    value={zone}
                    onChange={(e) => setZone(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="branch-addr">Hub Address</Label>
                <Input
                  id="branch-addr"
                  placeholder="Shaheb Bazar, Rajshahi"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="branch-phone">Contact Phone</Label>
                <Input
                  id="branch-phone"
                  placeholder="017XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full" disabled={isCreating}>
                {isCreating ? "Creating..." : "Create Branch"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">
              Active & Configured Branches ({branches.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-sm text-muted-foreground">Loading branches...</p>
            ) : branches.length === 0 ? (
              <p className="text-sm text-muted-foreground">No branches created yet.</p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {branches.map((b) => (
                  <div
                    key={b._id}
                    className="flex flex-col justify-between rounded-lg border p-4 space-y-2"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm">{b.name}</span>
                        <Badge variant={b.isActive ? "default" : "secondary"}>
                          {b.code} · {b.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <p className="text-xs font-medium text-primary">
                        Zone: {b.zone}
                      </p>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3 shrink-0" /> {b.address}
                      </p>
                      {b.phone && (
                        <p className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Phone className="h-3 w-3 shrink-0" /> {b.phone}
                        </p>
                      )}
                    </div>
                    <div className="flex justify-end pt-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          try {
                            await toggleActive({
                              id: b._id,
                              isActive: !b.isActive,
                            }).unwrap();
                            toast.success("Branch status updated");
                          } catch {
                            toast.error("Failed to update branch");
                          }
                        }}
                      >
                        {b.isActive ? "Deactivate" : "Activate"}
                      </Button>
                    </div>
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
