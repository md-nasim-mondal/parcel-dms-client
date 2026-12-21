/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import {
  CheckCircle,
  Clock,
  KeyRound,
  MapPin,
  MessageSquare,
  Package,
  Truck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ParcelChatDrawer } from "@/components/shared/ParcelChatDrawer";
import { useAuth } from "@/hooks/useAuth";
import {
  useAcceptCourierTaskMutation,
  useCompleteCourierDeliveryMutation,
  useConfirmCourierPickupMutation,
  useFailCourierDeliveryMutation,
  useGetCourierHistoryQuery,
  useGetCourierTasksQuery,
  useInitiateDeliveryOtpMutation,
  useRejectCourierTaskMutation,
  useUpdateCourierProgressMutation,
} from "@/redux/features/operations/operations.api";

const FAILURE_REASONS = [
  { value: "recipient_unavailable", label: "Recipient Unavailable" },
  { value: "recipient_refused", label: "Recipient Refused Parcel" },
  { value: "incorrect_address", label: "Incorrect / Incomplete Address" },
  { value: "recipient_unreachable", label: "Recipient Unreachable" },
  { value: "parcel_damaged", label: "Parcel Damaged" },
  { value: "pickup_failed", label: "Pickup Failed" },
];

export default function DeliveryDashboard() {
  const { user } = useAuth();
  const courierBranch = user?.branch || "Dhaka Metro";
  const [branchOnly, setBranchOnly] = useState(false);

  const { data: tasksData, isLoading } = useGetCourierTasksQuery();
  const { data: historyData } = useGetCourierHistoryQuery();
  const [acceptTask] = useAcceptCourierTaskMutation();
  const [rejectTask] = useRejectCourierTaskMutation();
  const [confirmPickup] = useConfirmCourierPickupMutation();
  const [updateProgress] = useUpdateCourierProgressMutation();
  const [initiateOtp] = useInitiateDeliveryOtpMutation();
  const [completeDelivery, { isLoading: completing }] =
    useCompleteCourierDeliveryMutation();
  const [failDelivery, { isLoading: failing }] = useFailCourierDeliveryMutation();

  const [completeModal, setCompleteModal] = useState<any>(null);
  const [otpInput, setOtpInput] = useState("");
  const [signatureInput, setSignatureInput] = useState("");
  const [podPhotoFile, setPodPhotoFile] = useState<File | null>(null);
  const [failModal, setFailModal] = useState<any>(null);
  const [failReason, setFailReason] = useState("recipient_unavailable");
  const [failNote, setFailNote] = useState("");
  const [chatParcel, setChatParcel] = useState<{
    id: string;
    trackingId: string;
  } | null>(null);

  const rawTasks = tasksData?.data || [];
  const tasks = branchOnly
    ? rawTasks.filter((t) => !t.zone || t.zone === courierBranch)
    : rawTasks;
  const history = historyData?.data || [];

  const pickupTasks = tasks.filter((t) =>
    ["approved", "pickup_assigned", "rescheduled"].includes(t.currentStatus)
  );
  const deliveryTasks = tasks.filter((t) =>
    ["picked", "at_hub", "dispatched", "in-transit", "out_for_delivery", "return_requested"].includes(
      t.currentStatus
    )
  );

  const handleAction = async (fn: () => Promise<unknown>, successMsg: string) => {
    try {
      await fn();
      toast.success(successMsg);
    } catch (err: any) {
      toast.error(err?.data?.message || "Action failed");
    }
  };

  const handleCompleteSubmit = async () => {
    if (!completeModal) return;
    if (completeModal.otpChallengeActive && !otpInput.trim()) {
      toast.error("Please enter the 6-digit Delivery OTP from the customer.");
      return;
    }
    try {
      await completeDelivery({
        id: completeModal._id,
        otp: otpInput.trim() || undefined,
        signatureText: signatureInput.trim() || undefined,
        photoFile: podPhotoFile,
      }).unwrap();
      toast.success("Delivery verified & completed!");
      setCompleteModal(null);
      setOtpInput("");
      setSignatureInput("");
      setPodPhotoFile(null);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to complete delivery");
    }
  };

  const handleFailSubmit = async () => {
    if (!failModal) return;
    try {
      await failDelivery({
        id: failModal._id,
        reason: failReason,
        note: failNote.trim() || undefined,
      }).unwrap();
      toast.success("Failed attempt recorded.");
      setFailModal(null);
      setFailNote("");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to record attempt");
    }
  };

  const renderTaskCard = (task: any) => {
    const isPickup = ["approved", "pickup_assigned", "rescheduled"].includes(
      task.currentStatus
    );
    const recipientName =
      task.receiver?.name || task.receiverInfo?.name || "Recipient";

    return (
      <Card key={task._id} className="border-slate-200 dark:border-slate-800">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono font-semibold text-base">
                {task.trackingId}
              </p>
              <p className="text-xs text-muted-foreground">
                {isPickup
                  ? `Sender: ${task.sender?.name || "Sender"}`
                  : `Recipient: ${recipientName}`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {task.zone && (
                <Badge variant="outline" className="text-xs">
                  {task.zone}
                </Badge>
              )}
              <Badge className="capitalize">
                {task.currentStatus.replace(/_/g, " ")}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-start gap-2 text-muted-foreground">
            <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
            <span>
              {isPickup ? task.pickupAddress : task.deliveryAddress}
            </span>
          </div>
          {task.pickupSlot?.date && isPickup && (
            <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400">
              <Clock className="w-3.5 h-3.5" />
              Slot: {task.pickupSlot.date} ({task.pickupSlot.window})
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            {isPickup ? (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    handleAction(
                      () => acceptTask(task._id).unwrap(),
                      "Pickup task accepted"
                    )
                  }
                >
                  Accept
                </Button>
                <Button
                  size="sm"
                  onClick={() =>
                    handleAction(
                      () =>
                        confirmPickup({
                          id: task._id,
                          location: task.pickupAddress,
                        }).unwrap(),
                      "Pickup confirmed!"
                    )
                  }
                >
                  Confirm Pickup
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    handleAction(
                      () => rejectTask({ id: task._id }).unwrap(),
                      "Task declined"
                    )
                  }
                >
                  Decline
                </Button>
              </>
            ) : (
              <>
                {task.currentStatus === "picked" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      handleAction(
                        () =>
                          updateProgress({
                            id: task._id,
                            status: "at_hub",
                            location: "Dhaka Central Hub",
                          }).unwrap(),
                        "Marked At Hub"
                      )
                    }
                  >
                    Mark At Hub
                  </Button>
                )}
                {["at_hub", "dispatched"].includes(task.currentStatus) && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      handleAction(
                        () =>
                          updateProgress({
                            id: task._id,
                            status: "in-transit",
                          }).unwrap(),
                        "Marked In Transit"
                      )
                    }
                  >
                    Start Transit
                  </Button>
                )}
                {["at_hub", "dispatched", "in-transit"].includes(
                  task.currentStatus
                ) && (
                  <Button
                    size="sm"
                    onClick={() =>
                      handleAction(
                        () =>
                          updateProgress({
                            id: task._id,
                            status: "out_for_delivery",
                          }).unwrap(),
                        "Out for Delivery! Delivery OTP sent to customer."
                      )
                    }
                  >
                    Out for Delivery
                  </Button>
                )}
                {["in-transit", "out_for_delivery"].includes(
                  task.currentStatus
                ) && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        handleAction(
                          () => initiateOtp(task._id).unwrap(),
                          "Delivery OTP sent to receiver"
                        )
                      }
                    >
                      <KeyRound className="w-3.5 h-3.5 mr-1" /> Send OTP
                    </Button>
                    <Button
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={() => setCompleteModal(task)}
                    >
                      <CheckCircle className="w-3.5 h-3.5 mr-1" /> Complete
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setFailModal(task)}
                    >
                      <XCircle className="w-3.5 h-3.5 mr-1" /> Failed
                    </Button>
                  </>
                )}
              </>
            )}

            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                setChatParcel({ id: task._id, trackingId: task.trackingId })
              }
            >
              <MessageSquare className="w-3.5 h-3.5 mr-1" /> Message
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Courier Operations Portal
            </h1>
            <Badge variant="secondary" className="text-xs">
              Branch: {courierBranch}
            </Badge>
          </div>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Manage assigned pickups, hub handoffs, customer OTP verification, and proof of delivery.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={branchOnly ? "default" : "outline"}
            onClick={() => setBranchOnly((v) => !v)}
          >
            {branchOnly ? `Showing: ${courierBranch}` : "Filter: My Branch"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Pending Pickups</p>
            <p className="text-2xl font-bold mt-1 flex items-center gap-2">
              <Package className="w-5 h-5 text-amber-500" /> {pickupTasks.length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Active Deliveries</p>
            <p className="text-2xl font-bold mt-1 flex items-center gap-2">
              <Truck className="w-5 h-5 text-blue-600" /> {deliveryTasks.length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Completed / Closed</p>
            <p className="text-2xl font-bold mt-1 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-600" /> {history.length}
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="pickups">
        <TabsList className="grid w-full grid-cols-3 max-w-md">
          <TabsTrigger value="pickups">Pickups ({pickupTasks.length})</TabsTrigger>
          <TabsTrigger value="deliveries">
            Deliveries ({deliveryTasks.length})
          </TabsTrigger>
          <TabsTrigger value="history">History ({history.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pickups" className="mt-4 space-y-4">
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading tasks...</p>
          ) : pickupTasks.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                No pickup tasks currently assigned to you.
              </CardContent>
            </Card>
          ) : (
            pickupTasks.map(renderTaskCard)
          )}
        </TabsContent>

        <TabsContent value="deliveries" className="mt-4 space-y-4">
          {deliveryTasks.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                No active delivery tasks assigned to you.
              </CardContent>
            </Card>
          ) : (
            deliveryTasks.map(renderTaskCard)
          )}
        </TabsContent>

        <TabsContent value="history" className="mt-4 space-y-3">
          {history.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                No completed tasks yet.
              </CardContent>
            </Card>
          ) : (
            history.map((item) => (
              <Card key={item._id}>
                <CardHeader className="py-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-mono">
                      {item.trackingId}
                    </CardTitle>
                    <Badge variant="outline" className="capitalize">
                      {item.currentStatus.replace(/_/g, " ")}
                    </Badge>
                  </div>
                  <CardDescription>{item.deliveryAddress}</CardDescription>
                </CardHeader>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>

      {/* Complete Delivery Modal */}
      <Dialog open={!!completeModal} onOpenChange={() => setCompleteModal(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Verify & Complete Delivery</DialogTitle>
            <DialogDescription>
              Enter the receiver&apos;s 6-digit Delivery OTP (if initiated) or capture Proof of Delivery signature.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {completeModal?.otpChallengeActive && (
              <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                A 6-digit Delivery OTP was sent to the customer. Ask the customer for the code and enter it below to complete delivery.
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="delivery-otp">
                Delivery OTP (6 digits){completeModal?.otpChallengeActive ? " *" : ""}
              </Label>
              <Input
                id="delivery-otp"
                placeholder="e.g. 482910"
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pod-signature">Receiver Signature / Name (POD)</Label>
              <Input
                id="pod-signature"
                placeholder="Recipient full name"
                value={signatureInput}
                onChange={(e) => setSignatureInput(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pod-photo">Proof of Delivery Photo (JPEG/PNG/WEBP, max 5MB)</Label>
              <Input
                id="pod-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setPodPhotoFile(e.target.files?.[0] || null)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCompleteModal(null)}>
              Cancel
            </Button>
            <Button onClick={handleCompleteSubmit} disabled={completing}>
              {completing ? "Verifying..." : "Confirm Delivered"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Record Failed Attempt Modal */}
      <Dialog open={!!failModal} onOpenChange={() => setFailModal(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Failed Attempt</DialogTitle>
            <DialogDescription>
              Select a standardized reason code for audit history.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Reason Code</Label>
              <Select value={failReason} onValueChange={setFailReason}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FAILURE_REASONS.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fail-note">Notes</Label>
              <Input
                id="fail-note"
                placeholder="Additional details..."
                value={failNote}
                onChange={(e) => setFailNote(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFailModal(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleFailSubmit} disabled={failing}>
              {failing ? "Saving..." : "Record Failure"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ParcelChatDrawer
        parcelId={chatParcel?.id || null}
        trackingId={chatParcel?.trackingId}
        open={!!chatParcel}
        onOpenChange={(open) => !open && setChatParcel(null)}
      />
    </div>
  );
}
