// FILE: ParcelManagementTable.tsx

// --- Import necessary dependencies from React, libraries, and local files. ---
/* eslint-disable @typescript-eslint/no-explicit-any */
import TableSkeleton from "@/components/shared/skeletons/TableSkeleton";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import {
    type ColumnDef,
    type ColumnFiltersState,
    flexRender,
    getCoreRowModel,
    getFacetedUniqueValues,
    type PaginationState,
    type Row,
    type SortingState,
    useReactTable,
    type VisibilityState,
} from "@tanstack/react-table";
import {
    ArrowRightIcon,
    ChevronDownIcon,
    ChevronFirstIcon,
    ChevronLastIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    ChevronUpIcon,
    Columns3Icon,
    EllipsisIcon,
    FilterIcon,
    InfoIcon,
    Package,
    PlusIcon,
    Scale,
    SearchIcon,
    Truck,
    XIcon,
} from "lucide-react";
import { useEffect, useId, useState } from "react";
import { useForm } from "react-hook-form";

import Error from "@/components/Error";
import Information from "@/components/Information";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Pagination,
    PaginationContent,
    PaginationItem,
} from "@/components/ui/pagination";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
    useBlockParcelMutation,
    useGetAllParcelsQuery,
    useUpdateStatusAndPersonnelMutation,
} from "@/redux/features/parcel/parcel.api";
import { useGetAllUsersQuery } from "@/redux/features/user/user.api";
import {
  useAssignPickupPersonnelMutation,
  useInitiateReturnMutation,
} from "@/redux/features/operations/operations.api";
import { ParcelChatDrawer } from "@/components/shared/ParcelChatDrawer";
import {
    ParcelStatus,
    ParcelType,
    ShippingType,
    type IParcel,
} from "@/types/sender.parcel.type";
import { IsActive, Role, type IUser } from "@/types/user.type";
import { getNameInitials } from "@/utils/getNameInitials";
import { getStatusColor } from "@/utils/getStatusColor";
import { zodResolver } from "@hookform/resolvers/zod";
import { DropdownMenuGroup } from "@radix-ui/react-dropdown-menu";
import { format } from "date-fns";
import { Link } from "react-router";
import { toast } from "sonner";
import z from "zod";
import { AdminCreateParcelDialog } from "./AdminParcelModal";

// --- Define Zod schemas for form validation. ---
const updateStatusPersonnelSchema = z.object({
  currentStatus: z.enum(Object.values(ParcelStatus) as [string]).optional(),
  currentLocation: z.string().nullable().optional(),
  deliveryPersonnelId: z.string().optional(),
});

const updateBlockedStatusSchema = z.object({
  isBlocked: z.string({
    error: "Blocked / unblocked status is required",
  }),
  reason: z.string().optional(),
});

// --- Define the columns for the Tanstack Table. Each object represents a column. ---
const columns: ColumnDef<IParcel>[] = [
  // --- Column for Tracking ID ---
  {
    header: "Tracking ID",
    accessorKey: "trackingId",
    cell: ({ row }) => (
      <div className='text-left'>{row.getValue("trackingId")}</div>
    ),
    size: 210,
    enableHiding: true,
    enableSorting: true,
  },
  // --- Column for Sender's information ---
  {
    header: "Sender",
    accessorKey: "sender",
    cell: ({ row }) => {
      const name = row.original?.sender?.name;
      const initials = getNameInitials(name);

      return (
        <div className='flex items-start gap-3'>
          <Avatar className='h-8 w-8 rounded-lg grayscale'>
            <AvatarFallback className='rounded-lg'>{initials}</AvatarFallback>
          </Avatar>
          <div className='space-y-1'>
            <div className='font-medium'>{name}</div>
            <div className='text-sm text-muted-foreground'>
              {row.original?.pickupAddress}
            </div>
            <div className='text-sm text-muted-foreground'>
              {row.original?.sender?.email}
            </div>
            <div className='text-sm text-muted-foreground'>
              {row.original?.sender?.phone}
            </div>
          </div>
        </div>
      );
    },
    size: 210,
    enableHiding: true,
    enableSorting: false,
  },
  // --- Column for Receiver's information ---
  {
    header: "Receiver",
    accessorKey: "receiver",
    cell: ({ row }) => {
      const name = row.original?.receiver?.name;
      const initials = getNameInitials(name);
      return (
        <div className='flex items-start gap-3'>
          <Avatar className='h-8 w-8 rounded-lg grayscale'>
            <AvatarFallback className='rounded-lg'>{initials}</AvatarFallback>
          </Avatar>
          <div className='space-y-1'>
            <div className='font-medium'>{row.original?.receiver?.name}</div>
            <div className='text-sm text-muted-foreground'>
              {row.original?.deliveryAddress}
            </div>
            <div className='text-sm text-muted-foreground'>
              {row.original?.receiver?.email}
            </div>
            <div className='text-sm text-muted-foreground'>
              {row.original?.receiver?.phone}
            </div>
          </div>
        </div>
      );
    },
    size: 210,
    enableHiding: true,
    enableSorting: false,
  },
  // --- Column for Estimated Delivery Date ---
  {
    header: "Estimated Delivery",
    accessorKey: "estimatedDelivery",
    cell: ({ row }) => (
      <div>{format(new Date(row.getValue("estimatedDelivery")), "PPP")}</div>
    ),
    size: 165,
    enableHiding: true,
    enableSorting: true,
  },
  // --- Column for Actual Delivery Date ---
  {
    header: "Delivered At",
    accessorKey: "deliveredAt",
    cell: ({ row }) => {
      const deliveredAt = row.getValue("deliveredAt");
      return (
        <div>
          {deliveredAt ? format(new Date(deliveredAt as string), "PPP") : "-"}
        </div>
      );
    },
    size: 165,
    enableHiding: true,
    enableSorting: true,
  },
  // --- Column for Cancellation Date ---
  {
    header: "Cancelled At",
    accessorKey: "cancelledAt",
    cell: ({ row }) => {
      const cancelledAt = row.getValue("cancelledAt");
      return (
        <div>
          {cancelledAt ? format(new Date(cancelledAt as string), "PPP") : "-"}
        </div>
      );
    },
    size: 165,
    enableHiding: true,
    enableSorting: true,
  },
  // --- Column for Parcel Information (Weight, Type, Shipping) ---
  {
    header: "Parcel Info",
    accessorKey: "weight",
    cell: ({ row }) => {
      const packageType = `${row.original?.type
        .charAt(0)
        .toUpperCase()}${row.original?.type.slice(1)}`;
      const shippingType = `${row.original?.shippingType
        .charAt(0)
        .toUpperCase()}${row.original?.shippingType.slice(1)}`;
      return (
        <div className='space-y-1'>
          <div className='font-medium flex items-center gap-2'>
            <Scale className='h-4 w-4' />
            {row.original?.weight} {row.original?.weightUnit}
          </div>
          <div className='text-sm text-muted-foreground flex items-center gap-2'>
            <Package className='h-4 w-4' />
            {packageType}
          </div>
          <div className='text-sm text-muted-foreground flex items-center gap-2'>
            <Truck className='h-4 w-4' />
            {shippingType}
          </div>
        </div>
      );
    },
    size: 130,
    enableHiding: true,
    enableSorting: true,
  },
  // --- Column for Delivery Cost ---
  {
    header: "Cost",
    accessorKey: "fee",
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("fee"));
      const formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "BDT",
        minimumFractionDigits: 0,
      }).format(amount);
      return (
        <div className='space-y-1'>
          <div>{formatted.slice(4)}</div>
          <div className='text-sm text-muted-foreground'>BDT</div>
        </div>
      );
    },
    size: 130,
    enableHiding: true,
    enableSorting: true,
  },
  // --- Column for Payment Status ---
  {
    header: "Paid",
    accessorKey: "isPaid",
    cell: ({ row }) => {
      return <div>{row.original?.isPaid ? "Yes" : "No"}</div>;
    },
    size: 100,
    enableHiding: true,
    enableSorting: true,
  },
  // --- Column for Blocked Status ---
  {
    header: "Blocked",
    accessorKey: "isBlocked",
    cell: ({ row }) => {
      const isBlocked = row.getValue("isBlocked");
      return (
        <Badge
          className={cn(
            "dark:text-white",
            !isBlocked
              ? "bg-green-100 text-green-800 dark:bg-green-800/40"
              : "bg-red-100 text-red-800 dark:bg-red-800/40"
          )}>
          {isBlocked ? "Yes" : "No"}
        </Badge>
      );
    },
    size: 100,
    enableHiding: true,
    enableSorting: true,
  },
  // --- Column for Current Location ---
  {
    header: "Current Location",
    accessorKey: "currentLocation",
    cell: ({ row }) => {
      const currentLocation = row.getValue("currentLocation");
      return <div>{currentLocation ? (currentLocation as string) : "-"}</div>;
    },
    size: 160,
    enableHiding: true,
    enableSorting: true,
  },
  // --- Column for Applied Coupon ---
  {
    header: "Coupon",
    accessorKey: "coupon",
    cell: ({ row }) => {
      return (
        <div className='text-left'>
          {row.getValue("coupon") ? row.getValue("coupon") : "-"}
        </div>
      );
    },
    size: 210,
    enableHiding: true,
    enableSorting: true,
  },
  // --- Column for Pickup Courier ---
  {
    header: "Pickup Courier",
    accessorKey: "pickupPersonnel",
    cell: ({ row }) => {
      const p = (row.original as { pickupPersonnel?: { name?: string; branch?: string } })
        ?.pickupPersonnel;
      return p?.name ? (
        <div className='text-xs'>
          <span className='font-medium'>{p.name}</span>
          {p.branch && (
            <span className='block text-muted-foreground'>[{p.branch}]</span>
          )}
        </div>
      ) : (
        "-"
      );
    },
    size: 160,
    enableHiding: true,
    enableSorting: false,
  },
  // --- Column for Assigned Delivery Personnel ---
  {
    header: "Delivery Personnel",
    accessorKey: "deliveryPersonnel",
    cell: ({ row }) => {
      const deliveryPersonnel = row.getValue("deliveryPersonnel");
      const personnelArray = Array.isArray(deliveryPersonnel)
        ? deliveryPersonnel
        : [];
      return (
        <>
          {personnelArray.length > 0
            ? personnelArray.map((personnel: any) => (
                <div key={personnel._id} className='text-xs'>
                  <span className='font-medium'>{personnel.name}</span>
                  {personnel.branch && (
                    <span className='block text-muted-foreground'>
                      [{personnel.branch}]
                    </span>
                  )}
                </div>
              ))
            : "-"}
        </>
      );
    },
    size: 180,
    enableHiding: true,
    enableSorting: true,
  },
  // --- Column for Creation Date ---
  {
    header: "Created At",
    accessorKey: "createdAt",
    cell: ({ row }) => {
      return <div>{format(new Date(row.getValue("createdAt")), "PPP")}</div>;
    },
    size: 180,
    enableHiding: true,
    enableSorting: true,
  },
  // --- Column for Current Parcel Status ---
  {
    header: "Status",
    accessorKey: "currentStatus",
    cell: ({ row }) => (
      <Badge className={getStatusColor(row.getValue("currentStatus"))}>
        {row.getValue("currentStatus")}
      </Badge>
    ),
    size: 100,
    enableHiding: true,
    enableSorting: true,
  },
  // --- Column for Row Actions (Edit, Delete, etc.) ---
  {
    id: "actions",
    header: () => <span>Actions</span>,
    cell: ({ row }) => <RowActions row={row} />,
    size: 60,
    enableHiding: false,
  },
];

// --- This is the main table component. It manages state for filters, sorting, and pagination. ---
export default function ParcelManagementTable() {
  // --- State management for component functionalities like dialogs, filters, and table state. ---
  const id = useId();
  const [open, setOpen] = useState(false);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [typeFilter, setTypeFilter] = useState<ParcelType[]>([]);
  const [shippingTypeFilter, setShippingTypeFilter] = useState<ShippingType[]>(
    []
  );
  const [blockedParcelFilter, setBlockedParcelFilter] = useState<
    boolean | undefined
  >(undefined);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    currentLocation: false,
    cancelledAt: false,
    coupon: false,
    isPaid: false,
  });
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [appliedSearchTerm, setAppliedSearchTerm] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);

  // --- Construct the query object to fetch data based on the current state of filters, search, and pagination. ---
  const currentQuery: any = {
    searchTerm: appliedSearchTerm || undefined,
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    sort: sorting.length > 0 ? sorting[0].id : "-createdAt",
    currentStatus: statusFilter.length > 0 ? statusFilter : undefined,
    type: typeFilter.length > 0 ? typeFilter : undefined,
    shippingType:
      shippingTypeFilter.length > 0 ? shippingTypeFilter : undefined,
    isBlocked:
      blockedParcelFilter !== undefined ? blockedParcelFilter : undefined,
  };

  // --- Fetch parcel data using the RTK Query hook. This hook handles fetching, caching, and re-fetching. ---
  const {
    data: parcelsData,
    isLoading: isLoadingParcels,
    isError: isErrorParcels,
  } = useGetAllParcelsQuery(currentQuery);

  // --- Handler functions to update state for search and filters. ---
  const handleSearch = () => {
    setAppliedSearchTerm(searchTerm);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setAppliedSearchTerm("");
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleStatusChange = (checked: boolean, value: ParcelStatus) => {
    setStatusFilter((prev) => {
      if (checked) {
        return [...prev, value];
      } else {
        return prev.filter((status) => status !== value);
      }
    });
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleTypeChange = (checked: boolean, value: ParcelType) => {
    setTypeFilter((prev) => {
      if (checked) {
        return [...prev, value];
      } else {
        return prev.filter((type) => type !== value);
      }
    });
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleShippingTypeChange = (checked: boolean, value: ShippingType) => {
    setShippingTypeFilter((prev) => {
      if (checked) {
        return [...prev, value];
      } else {
        return prev.filter((type) => type !== value);
      }
    });
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleBlockedParcelChange = (checked: boolean, value: boolean) => {
    setBlockedParcelFilter(checked ? value : undefined);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  // --- Initialize the table instance using the useReactTable hook with server-side options for pagination, sorting, and filtering. ---
  const table = useReactTable({
    data: parcelsData?.data || [],
    columns,
    manualPagination: true,
    pageCount: parcelsData?.meta?.totalPage,
    rowCount: parcelsData?.meta?.total,
    manualSorting: true,
    enableSortingRemoval: true,
    enableMultiSort: false,
    manualFiltering: true,
    getCoreRowModel: getCoreRowModel(),
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    getFacetedUniqueValues: getFacetedUniqueValues(),
    onSortingChange: (updater) => {
      setSorting(updater as SortingState);
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    },
    onPaginationChange: setPagination,
    state: {
      sorting,
      pagination,
      columnFilters,
      columnVisibility,
    },
  });

  // --- Display loading or error states before rendering the table. ---
  if (isLoadingParcels) {
    return (
      <div className='space-y-4 md:p-6'>
         <TableSkeleton rowCount={10} columnCount={10} />
      </div>
    );
  }

  if (!isLoadingParcels && isErrorParcels) {
    return <Error />;
  }

  // --- JSX for the filter controls area (search, status filter, etc.). ---
  const content = (
    <div className='flex flex-wrap items-center justify-between gap-3'>
      <div className='flex flex-wrap items-center gap-3'>
        <div className='relative'>
          <Input
            className='peer ps-9 pe-9'
            placeholder='Search By TrackingId...'
            type='text'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSearch();
              }
            }}
          />
          <div className='text-muted-foreground/80 pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3 peer-disabled:opacity-50'>
            <SearchIcon size={16} />
          </div>
          {searchTerm && (
            <button
              className='text-muted-foreground/80 hover:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 absolute inset-y-0 end-5 flex h-full w-9 items-center justify-center rounded-e-md transition-[color,box-shadow] outline-none focus:z-10 focus-visible:ring-[3px] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50'
              aria-label='Clear input'
              onClick={handleClearSearch}>
              <XIcon size={16} aria-hidden='true' />
            </button>
          )}
          <button
            onClick={handleSearch}
            className='text-muted-foreground/80 hover:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 absolute inset-y-0 end-0 flex h-full w-9 items-center justify-center rounded-e-md transition-[color,box-shadow] outline-none focus:z-10 focus-visible:ring-[3px] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50'
            aria-label='Submit search'
            type='submit'>
            <ArrowRightIcon size={16} aria-hidden='true' />
          </button>
          <div className='absolute -inset-y-4 -start-2 text-muted-foreground/80'>
            <Tooltip>
              <TooltipTrigger>
                <InfoIcon size={14} />
              </TooltipTrigger>
              <TooltipContent>
                <p>Search by tracking ID or address</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant='outline'>
              <FilterIcon
                className='-ms-1 opacity-60'
                size={16}
                aria-hidden='true'
              />
              Status
              {statusFilter.length > 0 && (
                <span className='bg-background text-muted-foreground/70 -me-1 inline-flex h-5 max-h-full items-center rounded border px-1 font-[inherit] text-[0.625rem] font-medium'>
                  {statusFilter.length}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className='w-auto min-w-36 p-3' align='start'>
            <div className='space-y-3'>
              <div className='text-muted-foreground text-xs font-medium'>
                Filters
              </div>
              <div className='space-y-3'>
                {Object.values(ParcelStatus).map((value, i) => (
                  <div key={value} className='flex items-center gap-2'>
                    <Checkbox
                      id={`status-${i}`}
                      checked={statusFilter.includes(value)}
                      onCheckedChange={(checked: boolean) =>
                        handleStatusChange(checked, value)
                      }
                    />
                    <Label
                      htmlFor={`status-${i}`}
                      className='flex grow justify-between gap-2 font-normal'>
                      {value}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </PopoverContent>
        </Popover>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant='outline'>
              <FilterIcon
                className='-ms-1 opacity-60'
                size={16}
                aria-hidden='true'
              />
              Parcel Type
              {typeFilter.length > 0 && (
                <span className='bg-background text-muted-foreground/70 -me-1 inline-flex h-5 max-h-full items-center rounded border px-1 font-[inherit] text-[0.625rem] font-medium'>
                  {typeFilter.length}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className='w-auto min-w-36 p-3' align='start'>
            <div className='space-y-3'>
              <div className='text-muted-foreground text-xs font-medium'>
                Filters
              </div>
              <div className='space-y-3'>
                {Object.values(ParcelType).map((value, i) => (
                  <div key={value} className='flex items-center gap-2'>
                    <Checkbox
                      id={`type-${i}`}
                      checked={typeFilter.includes(value)}
                      onCheckedChange={(checked: boolean) =>
                        handleTypeChange(checked, value)
                      }
                    />
                    <Label
                      htmlFor={`type-${i}`}
                      className='flex grow justify-between gap-2 font-normal'>
                      {value.charAt(0).toUpperCase() + value.slice(1)}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </PopoverContent>
        </Popover>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant='outline'>
              <FilterIcon
                className='-ms-1 opacity-60'
                size={16}
                aria-hidden='true'
              />
              Shipping Type
              {shippingTypeFilter.length > 0 && (
                <span className='bg-background text-muted-foreground/70 -me-1 inline-flex h-5 max-h-full items-center rounded border px-1 font-[inherit] text-[0.625rem] font-medium'>
                  {shippingTypeFilter.length}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className='w-auto min-w-36 p-3' align='start'>
            <div className='space-y-3'>
              <div className='text-muted-foreground text-xs font-medium'>
                Filters
              </div>
              <div className='space-y-3'>
                {Object.values(ShippingType).map((value, i) => (
                  <div key={value} className='flex items-center gap-2'>
                    <Checkbox
                      id={`shippingType-${i}`}
                      checked={shippingTypeFilter.includes(value)}
                      onCheckedChange={(checked: boolean) =>
                        handleShippingTypeChange(checked, value)
                      }
                    />
                    <Label
                      htmlFor={`shippingType-${i}`}
                      className='flex grow justify-between gap-2 font-normal'>
                      {value.charAt(0).toUpperCase() + value.slice(1)}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </PopoverContent>
        </Popover>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant='outline'>
              <FilterIcon
                className='-ms-1 opacity-60'
                size={16}
                aria-hidden='true'
              />
              Blocked
              {blockedParcelFilter !== undefined && (
                <span className='bg-background text-muted-foreground/70 -me-1 inline-flex h-5 max-h-full items-center rounded border px-1 font-[inherit] text-[0.625rem] font-medium'>
                  {blockedParcelFilter ? "Yes" : "No"}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className='w-auto min-w-36 p-3' align='start'>
            <div className='space-y-3'>
              <div className='text-muted-foreground text-xs font-medium'>
                Filters
              </div>
              <div className='space-y-3'>
                {["Yes", "No"].map((value, i) => (
                  <div key={value} className='flex items-center gap-2'>
                    <Checkbox
                      id={`blocking-${i}`}
                      checked={blockedParcelFilter === (value === "Yes")}
                      onCheckedChange={(checked: boolean) =>
                        handleBlockedParcelChange(checked, value === "Yes")
                      }
                    />
                    <Label
                      htmlFor={`blocking-${i}`}
                      className='flex grow justify-between gap-2 font-normal'>
                      {value}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </PopoverContent>
        </Popover>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='outline'>
              <Columns3Icon
                className='-ms-1 opacity-60'
                size={16}
                aria-hidden='true'
              />
              View
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end'>
            <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => {
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className='capitalize'
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
                    }
                    onSelect={(event) => event.preventDefault()}>
                    {column.id}
                  </DropdownMenuCheckboxItem>
                );
              })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className='flex flex-wrap items-center gap-3'>
        <Button onClick={() => setOpen(true)} className='ml-auto text-white'>
          <PlusIcon className='-ms-1 opacity-60' size={16} aria-hidden='true' />
          Create Parcel
        </Button>
        <AdminCreateParcelDialog open={open} onOpenChange={setOpen} />
      </div>
    </div>
  );

  if (
    !isLoadingParcels &&
    !isErrorParcels &&
    parcelsData &&
    parcelsData?.data.length === 0
  ) {
    return (
      <>
        {content}
        <Information message='No parcel data available' />
      </>
    );
  }

  // --- Render the main layout, including filters, the table, and pagination. ---
  return (
    <div className='space-y-4 overflow-x-hidden p-2 md:p-6 rounded-2xl'>
      {content}
      <div className='rounded-md border dark:border-zinc-700 overflow-auto'>
        <Table className='table-auto min-w-full'>
          <TableHeader className='px-8'>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className='dark:bg-slate-900 dark:hover:bg-slate-800 dark:even:bg-slate-800/50'>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead
                      key={header.id}
                      style={{ width: `${header.getSize()}px` }}
                      className='h-11'>
                      {header.isPlaceholder ? null : header.column.getCanSort() ? (
                        <div
                          className={cn(
                            "flex h-full cursor-pointer items-center justify-between gap-2 select-none"
                          )}
                          onClick={header.column.getToggleSortingHandler()}>
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                          {{
                            asc: (
                              <ChevronUpIcon
                                className='shrink-0 opacity-60'
                                size={16}
                                aria-hidden='true'
                              />
                            ),
                            desc: (
                              <ChevronDownIcon
                                className='shrink-0 opacity-60'
                                size={16}
                                aria-hidden='true'
                              />
                            ),
                          }[header.column.getIsSorted() as string] ?? null}
                        </div>
                      ) : (
                        flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className='dark:bg-slate-900 dark:hover:bg-slate-800 dark:even:bg-slate-800/50'>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className='last:py-0'>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow className='dark:bg-slate-900 dark:hover:bg-slate-800 dark:even:bg-slate-800/50'>
                <TableCell
                  colSpan={columns.length}
                  className='h-24 text-center'>
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* --- Pagination controls section. --- */}
      <div className='flex flex-wrap items-center justify-between gap-1 md:gap-8'>
        <div className='flex flex-wrap items-center gap-3'>
          <Label htmlFor={id} className='max-sm:sr-only'>
            Rows Per Page
          </Label>
          <Select
            value={table.getState().pagination.pageSize.toString()}
            onValueChange={(value) => {
              table.setPageSize(Number(value));
            }}>
            <SelectTrigger id={id} className='w-fit whitespace-nowrap'>
              <SelectValue placeholder='Select number of results' />
            </SelectTrigger>
            <SelectContent className='[&_*[role=option]]:ps-2 [&_*[role=option]]:pe-8 [&_*[role=option]>span]:start-auto [&_*[role=option]>span]:end-2'>
              {[5, 10, 25, 50].map((pageSize) => (
                <SelectItem key={pageSize} value={pageSize.toString()}>
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className='text-muted-foreground flex grow justify-end text-sm whitespace-nowrap'>
          <p
            className='text-muted-foreground text-sm whitespace-nowrap'
            aria-live='polite'>
            <span className='text-foreground'>
              {table.getState().pagination.pageIndex *
                table.getState().pagination.pageSize +
                1}
              -
              {Math.min(
                (table.getState().pagination.pageIndex + 1) *
                  table.getState().pagination.pageSize,
                table.getRowCount()
              )}
            </span>{" "}
            of{" "}
            <span className='text-foreground'>
              {table.getRowCount().toString()}
            </span>
          </p>
        </div>
        <div>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <Button
                  size='icon'
                  variant='outline'
                  className='disabled:pointer-events-none disabled:opacity-50'
                  onClick={() => table.firstPage()}
                  disabled={!table.getCanPreviousPage()}
                  aria-label='Go to first page'>
                  <ChevronFirstIcon size={16} aria-hidden='true' />
                </Button>
              </PaginationItem>
              <PaginationItem>
                <Button
                  size='icon'
                  variant='outline'
                  className='disabled:pointer-events-none disabled:opacity-50'
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                  aria-label='Go to previous page'>
                  <ChevronLeftIcon size={16} aria-hidden='true' />
                </Button>
              </PaginationItem>
              <PaginationItem>
                <Button
                  size='icon'
                  variant='outline'
                  className='disabled:pointer-events-none disabled:opacity-50'
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                  aria-label='Go to next page'>
                  <ChevronRightIcon size={16} aria-hidden='true' />
                </Button>
              </PaginationItem>
              <PaginationItem>
                <Button
                  size='icon'
                  variant='outline'
                  className='disabled:pointer-events-none disabled:opacity-50'
                  onClick={() => table.lastPage()}
                  disabled={!table.getCanNextPage()}
                  aria-label='Go to last page'>
                  <ChevronLastIcon size={16} aria-hidden='true' />
                </Button>
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </div>
    </div>
  );
}

// --- This component renders the actions for each table row (e.g., Change Status, Block). ---
function RowActions({ row }: { row: Row<IParcel> }) {
  // --- State for controlling the open/close state of the dialogs. ---
  const [open, setOpen] = useState(false);
  const [openBlock, setOpenBlock] = useState(false);
  const [openPickup, setOpenPickup] = useState(false);
  const [openReturn, setOpenReturn] = useState(false);
  const [openChat, setOpenChat] = useState(false);
  const [selectedPickupCourier, setSelectedPickupCourier] = useState("");
  const [returnReason, setReturnReason] = useState("");
  const [returnCourierId, setReturnCourierId] = useState("");

  // --- RTK Query mutations for updating parcel status and blocking a parcel. ---
  const [updateStatusAndPersonnel, { isLoading, isError, error }] =
    useUpdateStatusAndPersonnelMutation();
  const [assignPickup, { isLoading: isAssigningPickup }] =
    useAssignPickupPersonnelMutation();
  const [initiateReturn, { isLoading: isInitiatingReturn }] =
    useInitiateReturnMutation();
  const [
    blockParcel,
    { isLoading: isBlocking, isError: isBlockingError, error: blockingError },
  ] = useBlockParcelMutation();

  // --- Fetch a list of all active delivery personnel to populate the dropdown. ---
  const { data: deliveryPersonnelData } = useGetAllUsersQuery({
    limit: 1000,
    role: [Role.DELIVERY_PERSONNEL],
    isActive: [IsActive.ACTIVE],
  });

  const deliveryPersonnelList = (deliveryPersonnelData?.data as IUser[]) || [];

  // --- Initialize react-hook-form instances for the two forms. ---
  const form = useForm<z.infer<typeof updateStatusPersonnelSchema>>({
    resolver: zodResolver(updateStatusPersonnelSchema),
  });

  const formBlock = useForm<z.infer<typeof updateBlockedStatusSchema>>({
    resolver: zodResolver(updateBlockedStatusSchema),
  });

  // --- useEffect to populate the 'Change Status' form with current row data when the dialog is opened. ---
  useEffect(() => {
    if (open) {
      form.reset({
        currentStatus: row.original.currentStatus,
        currentLocation: row.original.currentLocation ?? "",
        deliveryPersonnelId:
          (row.original.deliveryPersonnel?.[0] as unknown as IUser)?._id ??
          undefined,
      });
    }
  }, [open, row.original, form]);

  // --- Handler for submitting the 'Change Status' form. ---
  const handleChangeStatus = async (
    data: z.infer<typeof updateStatusPersonnelSchema>
  ) => {
    try {
      await updateStatusAndPersonnel({
        id: row.original?._id,
        data: {
          currentStatus:
            row.original.currentStatus === data.currentStatus
              ? undefined
              : (data.currentStatus as ParcelStatus | undefined),
          currentLocation: data.currentLocation || undefined,
          deliveryPersonnelId: data.deliveryPersonnelId || undefined,
        },
      }).unwrap();

      setOpen(false);
      toast.success("Parcel status updated successfully");
    } catch (err) {
      console.error("Failed to update parcel status", err);
    }
  };

  // --- useEffect to show a toast notification if the status update fails. ---
  useEffect(() => {
    if (isError) {
      toast.error("Failed to update parcel status", {
        description: (error as any)?.data?.message,
      });
    }
  }, [isError, error]);

  // --- Handler for submitting the 'Block/Unblock' form. ---
  const handleBlockUnblock = async (
    data: z.infer<typeof updateBlockedStatusSchema>
  ) => {
    const { isBlocked, reason } = data;
    try {
      await blockParcel({
        id: row.original?._id,
        data: { isBlocked: isBlocked === "blocked", reason },
      }).unwrap();

      setOpenBlock(false);
      toast.success(
        `Parcel ${
          isBlocked === "blocked" ? "blocked" : "unblocked"
        } successfully`
      );
    } catch (err) {
      console.error("Failed to update parcel status", err);
    }
  };

  // --- useEffect to show a toast notification if the block/unblock action fails. ---
  useEffect(() => {
    if (isBlockingError) {
      toast.error("Failed to update parcel status", {
        description: (blockingError as any)?.data?.message,
      });
    }
  }, [isBlockingError, blockingError]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <div className='flex justify-end'>
          <Button
            size='icon'
            variant='ghost'
            className='shadow-none'
            aria-label='Edit item'>
            <EllipsisIcon size={16} aria-hidden='true' />
          </Button>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link to={`/admin/dashboard/parcel/details/${row.original?._id}`}>
              <span>View Details</span>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                <span>Change Status</span>
              </DropdownMenuItem>
            </DialogTrigger>
            <DialogContent className='sm:max-w-[425px]'>
              <DialogHeader>
                <DialogTitle>Change Status</DialogTitle>
                <DialogDescription>
                  Update status for parcel: {row.original?.trackingId}
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(handleChangeStatus)}
                  className='space-y-4'>
                  <FormField
                    control={form.control}
                    name='currentStatus'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Select a status</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}>
                          <FormControl className='w-full'>
                            <SelectTrigger>
                              <SelectValue placeholder='Select a status' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {Object.values(ParcelStatus).map((status) => (
                              <SelectItem key={status} value={status}>
                                {status}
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
                    name='currentLocation'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Current Location</FormLabel>
                        <FormControl>
                          <Input
                            placeholder='Enter current location'
                            {...field}
                            value={field.value ?? ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='deliveryPersonnelId'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Assign Delivery Personnel</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Select a personnel' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {deliveryPersonnelList.map((person) => (
                              <SelectItem
                                key={person._id}
                                value={person._id as string}>
                                {person.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant='outline' type='button'>
                        Cancel
                      </Button>
                    </DialogClose>
                    <Button type='submit' disabled={isLoading}>
                      {isLoading ? "Updating..." : "Update Status"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Dialog open={openBlock} onOpenChange={setOpenBlock}>
            <DialogTrigger asChild>
              <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                <span>Block / Unblock</span>
              </DropdownMenuItem>
            </DialogTrigger>
            <DialogContent className='sm:max-w-[425px]'>
              <DialogHeader>
                <DialogTitle>Change Block Status</DialogTitle>
                <DialogDescription>
                  Are you sure you want to block/unblock this parcel?
                </DialogDescription>
              </DialogHeader>
              <Form {...formBlock}>
                <form
                  onSubmit={formBlock.handleSubmit(handleBlockUnblock)}
                  className='space-y-4'>
                  <FormField
                    control={formBlock.control}
                    name='isBlocked'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Select a status</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}>
                          <FormControl className='w-full'>
                            <SelectTrigger>
                              <SelectValue placeholder='Select a status' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value='unblock'>Unblock</SelectItem>
                            <SelectItem value='blocked'>Blocked</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={formBlock.control}
                    name='reason'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Reason (if blocking)</FormLabel>
                        <FormControl>
                          <Input
                            placeholder='Enter reason'
                            {...field}
                            value={field.value ?? ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant='outline' type='button'>
                        Cancel
                      </Button>
                    </DialogClose>
                    <Button type='submit' disabled={isBlocking}>
                      {isBlocking ? "Updating..." : "Update"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => setOpenPickup(true)}>
          <span>Assign Pickup Courier</span>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setOpenReturn(true)}>
          <span>Initiate Return</span>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setOpenChat(true)}>
          <span>Open Parcel Chat</span>
        </DropdownMenuItem>
      </DropdownMenuContent>

      {/* Assign Pickup Courier Dialog */}
      <Dialog open={openPickup} onOpenChange={setOpenPickup}>
        <DialogContent className='sm:max-w-[425px]'>
          <DialogHeader>
            <DialogTitle>Assign Pickup Courier</DialogTitle>
            <DialogDescription>
              Assign an active delivery personnel to collect {row.original?.trackingId}.
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-4'>
            <Select
              value={selectedPickupCourier}
              onValueChange={setSelectedPickupCourier}>
              <SelectTrigger className='w-full'>
                <SelectValue placeholder='Select pickup courier' />
              </SelectTrigger>
              <SelectContent>
                {deliveryPersonnelList
                  .filter((p) => Boolean(p._id))
                  .sort((a, b) => {
                    const parcelZone = (row.original as { zone?: string })?.zone;
                    const aMatch = parcelZone && a.branch === parcelZone ? 0 : 1;
                    const bMatch = parcelZone && b.branch === parcelZone ? 0 : 1;
                    return aMatch - bMatch;
                  })
                  .map((p) => (
                    <SelectItem key={p._id} value={p._id || ""}>
                      {p.name} [{p.branch || "Dhaka Metro"}] ({p.email})
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant='outline' onClick={() => setOpenPickup(false)}>
              Cancel
            </Button>
            <Button
              disabled={!selectedPickupCourier || isAssigningPickup}
              onClick={async () => {
                try {
                  await assignPickup({
                    id: row.original._id,
                    pickupPersonnelId: selectedPickupCourier,
                  }).unwrap();
                  toast.success("Pickup courier assigned!");
                  setOpenPickup(false);
                } catch (e: any) {
                  toast.error(e?.data?.message || "Failed to assign pickup");
                }
              }}>
              {isAssigningPickup ? "Assigning..." : "Assign Pickup"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Initiate Return Dialog */}
      <Dialog open={openReturn} onOpenChange={setOpenReturn}>
        <DialogContent className='sm:max-w-[425px]'>
          <DialogHeader>
            <DialogTitle>Initiate Return to Sender</DialogTitle>
            <DialogDescription>
              Record return reason for {row.original?.trackingId}.
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-4'>
            <div className='space-y-1.5'>
              <Label>Return Reason</Label>
              <Input
                placeholder='e.g. 3 failed delivery attempts'
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
              />
            </div>
            <div className='space-y-1.5'>
              <Label>Return Courier (Optional)</Label>
              <Select
                value={returnCourierId}
                onValueChange={setReturnCourierId}>
                <SelectTrigger className='w-full'>
                  <SelectValue placeholder='Select courier' />
                </SelectTrigger>
                <SelectContent>
                  {deliveryPersonnelList
                    .filter((p) => Boolean(p._id))
                    .map((p) => (
                      <SelectItem key={p._id} value={p._id || ""}>
                        {p.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant='outline' onClick={() => setOpenReturn(false)}>
              Cancel
            </Button>
            <Button
              variant='destructive'
              disabled={!returnReason.trim() || isInitiatingReturn}
              onClick={async () => {
                try {
                  await initiateReturn({
                    id: row.original._id,
                    reason: returnReason.trim(),
                    courierId: returnCourierId || undefined,
                  }).unwrap();
                  toast.success("Return to sender initiated!");
                  setOpenReturn(false);
                } catch (e: any) {
                  toast.error(e?.data?.message || "Failed to initiate return");
                }
              }}>
              {isInitiatingReturn ? "Submitting..." : "Initiate Return"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ParcelChatDrawer
        parcelId={row.original?._id}
        trackingId={row.original?.trackingId}
        open={openChat}
        onOpenChange={setOpenChat}
      />
    </DropdownMenu>
  );
}
