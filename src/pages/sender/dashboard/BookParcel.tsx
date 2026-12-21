/* eslint-disable @typescript-eslint/no-explicit-any */
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import { CalendarClock, Calculator, Package, ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/shadcn-io/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  useEstimateParcelFeeMutation,
  useGetOperationsConfigQuery,
  useGetPickupSlotsQuery,
} from "@/redux/features/operations/operations.api";
import { useCreateParcelMutation } from "@/redux/features/parcel/parcel.api";
import { useGetSavedAddressesQuery } from "@/redux/features/user/user.api";
import { ParcelType, ShippingType } from "@/types/sender.parcel.type";

const formSchema = z
  .object({
    receiverName: z.string().min(2, "Receiver name is required").max(100),
    receiverPhone: z
      .string()
      .regex(/^(?:\+8801\d{9}|01\d{9})$/, "Use +8801XXXXXXXXX or 01XXXXXXXXX"),
    receiverEmail: z
      .string()
      .email("Invalid email format")
      .optional()
      .or(z.literal("")),
    pickupAddress: z.string().max(300).optional(),
    deliveryAddress: z
      .string()
      .min(5, "Delivery address must be at least 5 characters")
      .max(300),
    zone: z.string().min(2),
    pickupSlotId: z.string().optional(),
    type: z.enum(Object.values(ParcelType) as [string]),
    shippingType: z.enum(Object.values(ShippingType) as [string]),
    weight: z.coerce.number().min(0.1).max(50),
    length: z.coerce.number().min(1).max(300).optional(),
    width: z.coerce.number().min(1).max(300).optional(),
    height: z.coerce.number().min(1).max(300).optional(),
    quantity: z.coerce.number().int().min(1).max(100).default(1),
    handleWithCare: z.boolean().default(false),
    pickupInstructions: z.string().max(300).optional(),
    deliveryInstructions: z.string().max(300).optional(),
    couponCode: z.string().max(20).optional(),
  });

export default function BookParcel() {
  const navigate = useNavigate();
  const [selectedZone, setSelectedZone] = useState("Dhaka Metro");
  const { data: configData } = useGetOperationsConfigQuery();
  const { data: slotsData, isLoading: slotsLoading } = useGetPickupSlotsQuery({
    zone: selectedZone,
  });
  const [estimateFee, { data: feeEstimate }] = useEstimateParcelFeeMutation();
  const [createParcel, { isLoading }] = useCreateParcelMutation();
  const { data: savedAddressesData } = useGetSavedAddressesQuery();
  const savedAddresses = savedAddressesData?.data || [];

  const zones = configData?.data?.serviceZones || [
    "Dhaka Metro",
    "Dhaka Suburbs",
    "Chattogram",
    "Sylhet",
  ];
  const slots = slotsData?.data || [];

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      receiverName: "",
      receiverPhone: "",
      receiverEmail: "",
      pickupAddress: "",
      deliveryAddress: "",
      zone: "Dhaka Metro",
      pickupSlotId: "",
      type: ParcelType.PACKAGE,
      shippingType: ShippingType.STANDARD,
      weight: 1,
      length: 20,
      width: 15,
      height: 10,
      quantity: 1,
      handleWithCare: false,
      pickupInstructions: "",
      deliveryInstructions: "",
      couponCode: "",
    },
  });

  const watched = form.watch([
    "weight",
    "type",
    "shippingType",
    "length",
    "width",
    "height",
    "quantity",
    "handleWithCare",
    "zone",
    "couponCode",
  ]);

  useEffect(() => {
    const [
      weight,
      type,
      shippingType,
      length,
      width,
      height,
      quantity,
      handleWithCare,
      zone,
      couponCode,
    ] = watched;

    const timer = setTimeout(() => {
      estimateFee({
        weight: Number(weight) || 1,
        type,
        shippingType,
        dimensions:
          length && width && height
            ? {
                length: Number(length),
                width: Number(width),
                height: Number(height),
              }
            : undefined,
        quantity: Number(quantity) || 1,
        handleWithCare: Boolean(handleWithCare),
        zone,
        couponCode: couponCode || undefined,
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [JSON.stringify(watched)]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      const payload: Record<string, unknown> = {
        receiverName: values.receiverName,
        receiverPhone: values.receiverPhone,
        receiverEmail: values.receiverEmail || undefined,
        pickupAddress: values.pickupAddress || undefined,
        deliveryAddress: values.deliveryAddress,
        zone: values.zone,
        pickupSlotId: values.pickupSlotId || undefined,
        type: values.type,
        shippingType: values.shippingType,
        weight: values.weight,
        dimensions:
          values.length && values.width && values.height
            ? {
                length: values.length,
                width: values.width,
                height: values.height,
              }
            : undefined,
        quantity: values.quantity,
        handleWithCare: values.handleWithCare,
        pickupInstructions: values.pickupInstructions || undefined,
        deliveryInstructions: values.deliveryInstructions || undefined,
        couponCode: values.couponCode || undefined,
      };

      await createParcel(payload as any).unwrap();
      toast.success("Parcel booked and pickup scheduled!");
      navigate("/customer/dashboard/parcels");
    } catch (error) {
      toast.error("Failed to book parcel", {
        description: (error as any)?.data?.message || "Please check your details.",
      });
    }
  };

  const estimate = feeEstimate?.data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Book a Parcel & Schedule Pickup
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Send to any recipient—no pre-existing SwiftDrop receiver account required.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" /> Shipment Details
            </CardTitle>
            <CardDescription>
              Provide recipient contact, pickup slot, and package dimensions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="receiverName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Receiver Full Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Rahim Uddin" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="receiverPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Receiver Phone</FormLabel>
                        <FormControl>
                          <Input placeholder="017XXXXXXXX" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="receiverEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Receiver Email (Optional)</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="Link account if registered" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {savedAddresses.length > 0 && (
                  <div className="rounded-lg border border-border/70 bg-muted/30 p-3 space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      Quick-fill from your Address Book
                    </p>
                    <div className="grid md:grid-cols-2 gap-3">
                      <Select
                        onValueChange={(addrId) => {
                          const found = savedAddresses.find(
                            (a) => a._id === addrId
                          );
                          if (found) {
                            form.setValue("pickupAddress", found.address);
                          }
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Fill pickup address..." />
                        </SelectTrigger>
                        <SelectContent>
                          {savedAddresses.map((a) => (
                            <SelectItem key={a._id || a.label} value={a._id || a.label}>
                              {a.label} — {a.address}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Select
                        onValueChange={(addrId) => {
                          const found = savedAddresses.find(
                            (a) => a._id === addrId
                          );
                          if (found) {
                            form.setValue("deliveryAddress", found.address);
                            if (found.contactName) {
                              form.setValue("receiverName", found.contactName);
                            }
                            if (found.contactPhone) {
                              form.setValue("receiverPhone", found.contactPhone);
                            }
                          }
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Fill recipient / delivery..." />
                        </SelectTrigger>
                        <SelectContent>
                          {savedAddresses.map((a) => (
                            <SelectItem key={a._id || a.label} value={a._id || a.label}>
                              {a.label} — {a.address}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="pickupAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Pickup Address</FormLabel>
                        <FormControl>
                          <Input placeholder="Leave empty to use profile default" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="deliveryAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Delivery Address</FormLabel>
                        <FormControl>
                          <Input placeholder="House, Road, Area, City" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="zone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Service Zone</FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={(val) => {
                            field.onChange(val);
                            setSelectedZone(val);
                            form.setValue("pickupSlotId", "");
                          }}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select zone" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {zones.map((zName) => (
                              <SelectItem key={zName} value={zName}>
                                {zName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="pickupSlotId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-1.5">
                          <CalendarClock className="w-4 h-4" /> Pickup Time Slot
                        </FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue
                                placeholder={
                                  slotsLoading
                                    ? "Loading slots..."
                                    : "Select available slot"
                                }
                              />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {slots.map((slot) => (
                              <SelectItem key={slot._id} value={slot._id}>
                                {slot.date} • {slot.window} (
                                {slot.capacity - slot.bookedCount} left)
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <FormField
                    control={form.control}
                    name="weight"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Weight (kg)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.1" min="0.1" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="length"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>L (cm)</FormLabel>
                        <FormControl>
                          <Input type="number" min="1" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="width"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>W (cm)</FormLabel>
                        <FormControl>
                          <Input type="number" min="1" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="height"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>H (cm)</FormLabel>
                        <FormControl>
                          <Input type="number" min="1" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Qty</FormLabel>
                        <FormControl>
                          <Input type="number" min="1" max="100" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Parcel Type</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {Object.values(ParcelType).map((t) => (
                              <SelectItem key={t} value={t} className="capitalize">
                                {t}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="shippingType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Shipping Speed</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {Object.values(ShippingType).map((t) => (
                              <SelectItem key={t} value={t}>
                                {t.replace("_", " ").toUpperCase()}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="couponCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Coupon Code</FormLabel>
                        <FormControl>
                          <Input placeholder="Optional" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="handleWithCare"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-3 rounded-lg border p-3">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-0.5">
                        <FormLabel className="flex items-center gap-1.5 cursor-pointer">
                          <ShieldAlert className="w-4 h-4 text-amber-500" />
                          Handle with Care (+৳20)
                        </FormLabel>
                        <p className="text-xs text-muted-foreground">
                          Priority fragile handling during pickup, hub sorting, and delivery.
                        </p>
                      </div>
                    </FormItem>
                  )}
                />

                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="pickupInstructions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Pickup Instructions</FormLabel>
                        <FormControl>
                          <Textarea rows={2} placeholder="Gate code, floor, or timing note" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="deliveryInstructions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Delivery Instructions</FormLabel>
                        <FormControl>
                          <Textarea rows={2} placeholder="Call on arrival, leave at reception, etc." {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={isLoading} size="lg">
                    {isLoading ? <Spinner variant="circle-filled" /> : "Confirm & Book Parcel"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Live Pricing Breakdown */}
        <Card className="h-fit border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calculator className="w-5 h-5 text-primary" /> Fee Estimate
            </CardTitle>
            <CardDescription>
              Authoritative server-calculated pricing in BDT.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Billable Weight</span>
              <span className="font-medium">{estimate?.billableWeight ?? 1} kg</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Base Fee</span>
              <span>৳{estimate?.baseFee ?? 50}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Weight Charge</span>
              <span>৳{estimate?.weightCharge ?? 100}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Category Surcharge</span>
              <span>৳{estimate?.typeSurcharge ?? 10}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Speed & Zone</span>
              <span>৳{estimate?.shippingSurcharge ?? 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Handling Surcharge</span>
              <span>৳{estimate?.handlingSurcharge ?? 0}</span>
            </div>
            {estimate?.discount ? (
              <div className="flex justify-between text-emerald-600">
                <span>Coupon Discount</span>
                <span>-৳{estimate.discount}</span>
              </div>
            ) : null}
            <div className="border-t pt-3 flex justify-between items-center text-base font-bold">
              <span>Estimated Total</span>
              <span className="text-primary text-xl">৳{estimate?.totalFee ?? 160}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
