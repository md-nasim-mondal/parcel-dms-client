/* eslint-disable @typescript-eslint/no-explicit-any */
import TableSkeleton from "@/components/shared/skeletons/TableSkeleton";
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
    SearchIcon,
    Truck,
    XIcon,
} from "lucide-react";
import { useEffect, useId, useState } from "react";

import DeleteConfirmation from "@/components/DeleteConformation";
import { ParcelChatDrawer } from "@/components/shared/ParcelChatDrawer";
import Error from "@/components/Error";
import Information from "@/components/Information";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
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
    useConfirmParcelDeliveryMutation,
    useGetIncomingParcelsQuery,
} from "@/redux/features/parcel/parcel.api";
import { ParcelStatus, type IParcel } from "@/types/sender.parcel.type";
import { getNameInitials } from "@/utils/getNameInitials";
import { getStatusColor } from "@/utils/getStatusColor";
import { format } from "date-fns";
import { toast } from "sonner";

const columns: ColumnDef<IParcel>[] = [
  {
    header: "Sender",
    accessorKey: "sender",
    cell: ({ row }) => {
      const name = row?.original?.sender?.name;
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
  {
    header: "Estimated Delivery",
    accessorKey: "estimatedDelivery",
    cell: ({ row }) => (
      <div>{format(row.getValue("estimatedDelivery"), "PPP")}</div>
    ),
    size: 165,
    enableHiding: true,
    enableSorting: true,
  },
  {
    header: "Deliver At",
    accessorKey: "deliveredAt",
    cell: ({ row }) => {
      const deliveredAt = row.getValue("deliveredAt");
      return (
        <div>{deliveredAt ? format(deliveredAt as Date, "PPP") : "-"}</div>
      );
    },
    size: 165,
    enableHiding: true,
    enableSorting: true,
  },
  {
    header: "Cancelled At",
    accessorKey: "cancelledAt",
    cell: ({ row }) => {
      const cancelledAt = row.getValue("cancelledAt");
      return (
        <div>{cancelledAt ? format(cancelledAt as Date, "PPP") : "-"}</div>
      );
    },
    size: 165,
    enableHiding: true,
    enableSorting: true,
  },

  {
    header: "Parcel Info",
    accessorKey: "packageType",
    cell: ({ row }) => {
      const packageType = `${row.original?.type
        .charAt(0)
        .toUpperCase()}${row.original?.type.slice(1)}`;
      const shippingType = `${row.original?.shippingType
        .charAt(0)
        .toUpperCase()}${row.original?.shippingType.slice(1)}`;
      return (
        <div className='space-y-1'>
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
  {
    header: "Created At",
    accessorKey: "createdAt",
    cell: ({ row }) => {
      return <div>{format(row.getValue("createdAt") as Date, "PPP")}</div>;
    },
    size: 180,
    enableHiding: true,
    enableSorting: true,
  },
  {
    id: "actions",
    header: () => <span className='sr-only'>Actions</span>,
    cell: ({ row }) => <RowActions row={row} />,
    size: 60,
    enableHiding: false,
  },
];

export default function ReceiverIncomingParcelTable() {
  const id = useId();
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    receiver: false,
    createdAt: false,
    cancelledAt: false,
    isPaid: false,
  });
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  // Add search states
  const [searchTerm, setSearchTerm] = useState("");
  const [appliedSearchTerm, setAppliedSearchTerm] = useState("");

  const [sorting, setSorting] = useState<SortingState>([]);

  const currentQuery = {
    searchTerm: appliedSearchTerm || undefined,
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    sort: sorting.length > 0 ? sorting[0].id : "-createdAt",
    currentStatus: statusFilter.length > 0 ? [...statusFilter] : undefined,
  };

  const {
    data: incomingParcels,
    isLoading: isLoadingIncomingParcels,
    isError: isErrorIncomingParcels,
  } = useGetIncomingParcelsQuery({
    ...currentQuery,
  });

  // Search handlers
  const handleSearch = () => {
    setAppliedSearchTerm(searchTerm);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setAppliedSearchTerm("");
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  // handleStatusChange function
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

  const table = useReactTable({
    data: incomingParcels?.data || [],
    columns,
    // Server-side pagination configuration
    manualPagination: true,
    pageCount: incomingParcels?.meta?.totalPage,
    rowCount: incomingParcels?.meta?.total,

    // Server-side sorting configuration
    manualSorting: true,
    enableSortingRemoval: true,
    enableMultiSort: false,

    // manual filtering
    manualFiltering: true,

    getCoreRowModel: getCoreRowModel(),
    // getSortedRowModel: getSortedRowModel(),

    // onSortingChange: setSorting,
    // getPaginationRowModel: getPaginationRowModel(),
    // onPaginationChange: setPagination,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    // getFilteredRowModel: getFilteredRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    // Event handlers
    onSortingChange: (updater) => {
      setSorting(updater);
      // Reset to first page when sorting changes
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

  if (isLoadingIncomingParcels) {
    return (
      <div className='space-y-4 md:p-6'>
         <TableSkeleton rowCount={10} columnCount={9} />
      </div>
    );
  }

  if (!isLoadingIncomingParcels && isErrorIncomingParcels) {
    return <Error />;
  }

  return (
    <div className='space-y-4 overflow-x-hidden md:p-6 rounded-2xl'>
      {/* Filters */}
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex flex-wrap items-center gap-3'>
          {/* Filter by tracking id / address */}
          <div className='relative'>
            <Input
              // id={id}
              className='peer ps-9 pe-9'
              placeholder='Search...'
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
            {
              <button
                onClick={handleSearch}
                className='text-muted-foreground/80 hover:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 absolute inset-y-0 end-0 flex h-full w-9 items-center justify-center rounded-e-md transition-[color,box-shadow] outline-none focus:z-10 focus-visible:ring-[3px] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50'
                aria-label='Submit search'
                type='submit'>
                <ArrowRightIcon size={16} aria-hidden='true' />
              </button>
            }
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

          {/* Filter by status */}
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
                  {Object.values(ParcelStatus)
                    .filter(
                      (status) =>
                        ![
                          ParcelStatus.DELIVERED,
                          ParcelStatus.FLAGGED,
                          ParcelStatus.RETURNED,
                          ParcelStatus.BLOCKED,
                          ParcelStatus.CANCELLED,
                        ].includes(status as any)
                    )
                    .map((value, i) => (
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
          {/* Toggle columns visibility */}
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
      </div>
      {!isLoadingIncomingParcels &&
      !isErrorIncomingParcels &&
      incomingParcels &&
      incomingParcels?.data.length === 0 ? (
        <>
          <Information message='No parcel data available' />
        </>
      ) : (
        <>
          {/* Table */}
          <div className='rounded-md border overflow-auto'>
            <Table className='table-auto min-w-full'>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow
                    className='dark:bg-slate-900 dark:hover:bg-slate-800 dark:even:bg-slate-800/50'
                    key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                      return (
                        <TableHead
                          key={header.id}
                          style={{ width: `${header.getSize()}px` }}
                          className='h-11'>
                          {header.isPlaceholder ? null : header.column.getCanSort() ? (
                            <div
                              className={cn(
                                header.column.getCanSort() &&
                                  "flex h-full cursor-pointer items-center justify-between gap-2 select-none"
                              )}
                              onClick={header.column.getToggleSortingHandler()}
                              onKeyDown={(e) => {
                                // Enhanced keyboard handling for sorting
                                if (
                                  header.column.getCanSort() &&
                                  (e.key === "Enter" || e.key === " ")
                                ) {
                                  e.preventDefault();
                                  header.column.getToggleSortingHandler()?.(e);
                                }
                              }}
                              tabIndex={
                                header.column.getCanSort() ? 0 : undefined
                              }>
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
                      className='dark:bg-slate-900 dark:hover:bg-slate-800 dark:even:bg-slate-800/50'
                      key={row.id}
                      data-state={row.getIsSelected() && "selected"}>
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

          {/* Pagination */}
          <div className='flex flex-wrap items-center justify-between gap-8'>
            {/* Results per page */}
            <div className='flex flex-wrap items-center gap-3'>
              <Label htmlFor={id} className='max-sm:sr-only'>
                Rows per page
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
            {/* Page number information */}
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
                    Math.max(
                      table.getState().pagination.pageIndex *
                        table.getState().pagination.pageSize +
                        table.getState().pagination.pageSize,
                      0
                    ),
                    table.getRowCount()
                  )}
                </span>{" "}
                of{" "}
                <span className='text-foreground'>
                  {table.getRowCount().toString()}
                </span>
              </p>
            </div>

            {/* Pagination buttons */}
            <div>
              <Pagination>
                <PaginationContent>
                  {/* First page button */}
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
                  {/* Previous page button */}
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
                  {/* Next page button */}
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
                  {/* Last page button */}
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
        </>
      )}
    </div>
  );
}

function RowActions({ row }: { row: Row<IParcel> }) {
  const [openChat, setOpenChat] = useState(false);
  const [
    confirmParcelDelivery,
    { isLoading: isConfirming, isError: isConfirmError, error: confirmError },
  ] = useConfirmParcelDeliveryMutation();

  // Confirm Delivery
  const handleConfirmDelivery = async (row: Row<IParcel>) => {
    try {
      await confirmParcelDelivery(row.original?._id).unwrap();

      toast.success(
        "Parcel confirmed successfully. You can find it in Delivery History."
      );
    } catch (error) {
      console.error("Failed to delete parcel", error);
    }
  };

  useEffect(() => {
    if (isConfirmError) {
      toast.error("Failed to confirm parcel", {
        description: (confirmError as any)?.data?.message,
      });
    }
  }, [isConfirmError, confirmError]);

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
        <DropdownMenuItem asChild>
          <DeleteConfirmation
            trigger={
              <DropdownMenuItem
                className='focus:text-destructive'
                onSelect={(e) => e.preventDefault()}>
                <span>Confirm Delivery</span>
              </DropdownMenuItem>
            }
            title='Are you sure?'
            description={`Are you sure you want to confirm this parcel delivery?`}
            onConfirm={() => {
              handleConfirmDelivery(row);
            }}
            isLoading={isConfirming}
            confirmText='Yes, confirm'
          />
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setOpenChat(true)}>
          <span>Message Courier</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
      <ParcelChatDrawer
        parcelId={row.original?._id}
        trackingId={row.original?.trackingId}
        open={openChat}
        onOpenChange={setOpenChat}
      />
    </DropdownMenu>
  );
}
