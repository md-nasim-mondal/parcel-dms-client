import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useCreatePickupSlotMutation,
  useGetAllPickupSlotsQuery,
  useGetOperationsConfigQuery,
  useUpdateOperationsConfigMutation,
  useUpdatePickupSlotMutation,
} from "@/redux/features/operations/operations.api";

export default function AdminSettings() {
  const { data: configData } = useGetOperationsConfigQuery();
  const { data: slotsData } = useGetAllPickupSlotsQuery();
  const [updateConfig, { isLoading: savingConfig }] =
    useUpdateOperationsConfigMutation();
  const [createSlot, { isLoading: creatingSlot }] = useCreatePickupSlotMutation();
  const [updateSlot] = useUpdatePickupSlotMutation();

  const [baseFee, setBaseFee] = useState(50);
  const [defaultSlotCapacity, setDefaultSlotCapacity] = useState(20);
  const [maxAttempts, setMaxAttempts] = useState(3);
  const [zonesText, setZonesText] = useState("");
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [inAppEnabled, setInAppEnabled] = useState(true);

  const [slotDate, setSlotDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [slotWindow, setSlotWindow] = useState("09:00-12:00");
  const [slotZone, setSlotZone] = useState("Dhaka Metro");
  const [slotCapacity, setSlotCapacity] = useState(20);

  useEffect(() => {
    if (configData?.data) {
      setBaseFee(configData.data.baseFee);
      setDefaultSlotCapacity(configData.data.defaultSlotCapacity);
      setMaxAttempts(configData.data.maxDeliveryAttempts);
      setZonesText((configData.data.serviceZones || []).join(", "));
      setEmailEnabled(configData.data.emailNotificationsEnabled);
      setInAppEnabled(configData.data.inAppNotificationsEnabled);
    }
  }, [configData]);

  const handleSaveConfig = async () => {
    try {
      await updateConfig({
        baseFee: Number(baseFee),
        defaultSlotCapacity: Number(defaultSlotCapacity),
        maxDeliveryAttempts: Number(maxAttempts),
        serviceZones: zonesText
          .split(",")
          .map((z) => z.trim())
          .filter(Boolean),
        emailNotificationsEnabled: emailEnabled,
        inAppNotificationsEnabled: inAppEnabled,
      }).unwrap();
      toast.success("Operations configuration saved!");
    } catch {
      toast.error("Failed to save configuration");
    }
  };

  const handleCreateSlot = async () => {
    try {
      await createSlot({
        date: slotDate,
        window: slotWindow,
        zone: slotZone,
        capacity: Number(slotCapacity),
      }).unwrap();
      toast.success("Pickup slot created!");
    } catch {
      toast.error("Failed to create slot (may already exist for date/window/zone)");
    }
  };

  const slots = slotsData?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Operations Settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Configure pricing, service zones, pickup slots, and notification rules.
        </p>
      </div>

      <Tabs defaultValue="operations">
        <TabsList className="grid w-full grid-cols-3 max-w-md">
          <TabsTrigger value="operations">Pricing & Zones</TabsTrigger>
          <TabsTrigger value="slots">Pickup Slots</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="operations">
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Pricing & Service Coverage</CardTitle>
              <CardDescription>
                Persisted in MongoDB OperationsConfig.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="base-fee">Base Fee (BDT)</Label>
                  <Input
                    id="base-fee"
                    type="number"
                    value={baseFee}
                    onChange={(e) => setBaseFee(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="slot-cap">Default Slot Capacity</Label>
                  <Input
                    id="slot-cap"
                    type="number"
                    value={defaultSlotCapacity}
                    onChange={(e) => setDefaultSlotCapacity(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="max-att">Max Delivery Attempts</Label>
                  <Input
                    id="max-att"
                    type="number"
                    value={maxAttempts}
                    onChange={(e) => setMaxAttempts(Number(e.target.value))}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="zones">Service Zones (comma-separated)</Label>
                <Input
                  id="zones"
                  value={zonesText}
                  onChange={(e) => setZonesText(e.target.value)}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleSaveConfig} disabled={savingConfig}>
                {savingConfig ? "Saving..." : "Save Configuration"}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="slots" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Add Pickup Slot</CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-4 gap-4">
              <Input
                type="date"
                value={slotDate}
                onChange={(e) => setSlotDate(e.target.value)}
              />
              <Input
                placeholder="09:00-12:00"
                value={slotWindow}
                onChange={(e) => setSlotWindow(e.target.value)}
              />
              <Input
                placeholder="Dhaka Metro"
                value={slotZone}
                onChange={(e) => setSlotZone(e.target.value)}
              />
              <div className="flex gap-2">
                <Input
                  type="number"
                  value={slotCapacity}
                  onChange={(e) => setSlotCapacity(Number(e.target.value))}
                />
                <Button onClick={handleCreateSlot} disabled={creatingSlot}>
                  Add
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Configured Slots ({slots.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {slots.slice(0, 20).map((slot) => (
                <div
                  key={slot._id}
                  className="flex flex-wrap items-center justify-between gap-2 p-3 border rounded-lg text-sm"
                >
                  <div>
                    <span className="font-medium">{slot.date}</span> • {slot.window} •{" "}
                    <span className="text-muted-foreground">{slot.zone}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs">
                      {slot.bookedCount}/{slot.capacity} booked
                    </span>
                    <Badge variant={slot.isActive ? "default" : "secondary"}>
                      {slot.isActive ? "Active" : "Paused"}
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        updateSlot({ id: slot._id, isActive: !slot.isActive })
                      }
                    >
                      {slot.isActive ? "Pause" : "Activate"}
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Notification Channels</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <Label>Email Notifications</Label>
                  <p className="text-xs text-muted-foreground">
                    Send transactional emails for OTP, pickup, and delivery updates.
                  </p>
                </div>
                <Checkbox
                  checked={emailEnabled}
                  onCheckedChange={(v) => setEmailEnabled(Boolean(v))}
                />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <Label>In-App Notifications</Label>
                  <p className="text-xs text-muted-foreground">
                    Deliver real-time alerts to user dashboards.
                  </p>
                </div>
                <Checkbox
                  checked={inAppEnabled}
                  onCheckedChange={(v) => setInAppEnabled(Boolean(v))}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleSaveConfig} disabled={savingConfig}>
                Save Preferences
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
