import { useState } from "react";
import { MapPin, Plus, Trash2, Star, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  useGetSavedAddressesQuery,
  useAddSavedAddressMutation,
  useDeleteSavedAddressMutation,
} from "@/redux/features/user/user.api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export default function AddressBook() {
  const { data, isLoading } = useGetSavedAddressesQuery();
  const [addAddress, { isLoading: isAdding }] = useAddSavedAddressMutation();
  const [deleteAddress, { isLoading: isDeleting }] =
    useDeleteSavedAddressMutation();

  const [label, setLabel] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [isDefault, setIsDefault] = useState(false);

  const addresses = data?.data || [];

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !address.trim()) {
      toast.error("Please provide both a label and full address.");
      return;
    }
    try {
      await addAddress({
        label: label.trim(),
        address: address.trim(),
        city: city.trim() || undefined,
        contactName: contactName.trim() || undefined,
        contactPhone: contactPhone.trim() || undefined,
        isDefault,
      }).unwrap();
      toast.success("Address saved to your address book.");
      setLabel("");
      setAddress("");
      setCity("");
      setContactName("");
      setContactPhone("");
      setIsDefault(false);
    } catch (err: unknown) {
      const errorObj = err as { data?: { message?: string } };
      toast.error(errorObj?.data?.message || "Failed to save address.");
    }
  };

  const handleDelete = async (id?: string) => {
    if (!id) return;
    try {
      await deleteAddress(id).unwrap();
      toast.success("Address removed.");
    } catch (err: unknown) {
      const errorObj = err as { data?: { message?: string } };
      toast.error(errorObj?.data?.message || "Failed to delete address.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Address Book</h1>
        <p className="text-sm text-muted-foreground">
          Save frequent pickup locations and recipient addresses for faster
          parcel booking.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Plus className="h-4 w-4 text-primary" />
              Add New Address
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="addr-label">Label</Label>
                <Input
                  id="addr-label"
                  placeholder="Home, Office, Warehouse..."
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="addr-line">Street Address</Label>
                <Input
                  id="addr-line"
                  placeholder="House 12, Road 4, Banani, Dhaka"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="addr-city">City / District</Label>
                <Input
                  id="addr-city"
                  placeholder="Dhaka"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="addr-contact">Contact Name</Label>
                  <Input
                    id="addr-contact"
                    placeholder="Optional"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="addr-phone">Contact Phone</Label>
                  <Input
                    id="addr-phone"
                    placeholder="017XXXXXXXX"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                />
                Set as default pickup address
              </label>
              <Button type="submit" className="w-full" disabled={isAdding}>
                {isAdding ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Address"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <MapPin className="h-4 w-4 text-primary" />
              Saved Addresses ({addresses.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-sm text-muted-foreground">
                Loading saved addresses...
              </p>
            ) : addresses.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                No saved addresses yet. Add your first pickup or recipient
                address on the left.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {addresses.map((item) => (
                  <div
                    key={item._id}
                    className="flex flex-col justify-between rounded-lg border p-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm">
                          {item.label}
                        </span>
                        {item.isDefault && (
                          <Badge variant="secondary" className="gap-1 text-xs">
                            <Star className="h-3 w-3" /> Default
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-foreground">{item.address}</p>
                      {item.city && (
                        <p className="text-xs text-muted-foreground">
                          {item.city}
                        </p>
                      )}
                      {(item.contactName || item.contactPhone) && (
                        <p className="text-xs text-muted-foreground">
                          {[item.contactName, item.contactPhone]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                    </div>
                    <div className="mt-3 flex justify-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={isDeleting}
                        onClick={() => handleDelete(item._id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="mr-1 h-3.5 w-3.5" />
                        Remove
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
