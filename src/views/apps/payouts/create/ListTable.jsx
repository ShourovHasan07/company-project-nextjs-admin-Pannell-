"use client";

// React Imports
import { useState, useMemo, useEffect, useCallback, useRef } from "react";

import { useRouter } from "next/navigation";

import { useSession } from "next-auth/react";

// MUI Imports
import Card from "@mui/material/Card";
import CardHeader from "@mui/material/CardHeader";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Button from "@mui/material/Button";

import { toast } from "react-toastify";

import { format } from "date-fns";

import classnames from "classnames";

import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
} from "@tanstack/react-table";

// Third-party Imports
import Tooltip from "@mui/material/Tooltip";

import TableFilters from "./TableFilters";

import LoaderIcon from "@/components/common/Loader";
import PayoutConfirmDialog from "@/components/dialogs/PayoutConfirmDialog";

// Util Imports
import { payableStatusLabel, payableStatusColor, stripeAccountStatusLabel, stripeAccountStatusColor } from "@/utils/helpers";

// Style Imports
import tableStyles from "@core/styles/table.module.css";

import { useAbility } from "@/contexts/AbilityContext";
import ProtectedRouteURL from "@/components/casl/ProtectedRoute";

// API Helper
import pageApiHelper from "@/utils/pageApiHelper";

// Column Definitions
const columnHelper = createColumnHelper();

// Debounce hook for search optimization
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

const ListTable = () => {
  const ability = useAbility();
  const router = useRouter();

  // Session
  const { data: session } = useSession();
  const token = session?.accessToken;
  const abortControllerRef = useRef(null);

  // States for data
  const [data, setData] = useState([]);
  // Pagination state - disabled to show all data
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10000,
  });

  // Filter states
  const [filters, setFilters] = useState({
    search: "",
    expert: "all",
    status: "all",
    dateFrom: null,
    dateTo: null,
  });

  // Debounced search value
  const debouncedSearch = useDebounce(filters.search, 500);

  // Sorting state
  const [sorting, setSorting] = useState([]);

  // Loading and error states
  const [isLoading, setIsLoading] = useState(true);
  const [loadingId, setLoadingId] = useState(null);
  const [paymentProcessing, setPaymentProcessing] = useState(false);

  // Confirmation dialog state
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    message: "",
    title: "",
  });

  // Build query params for API
  const buildQueryParams = useCallback(() => {
    const params = {
      page: 1,
      pageSize: 10000,
    };

    // Add search filter
    if (debouncedSearch) {
      params.search = debouncedSearch;
    }

    // Add expert filter
    if (filters.expert && filters.expert !== "all") {
      params.expertId = filters.expert;
    }

    // Add status filter
    if (filters.status && filters.status !== "all") {
      params.accountStatus = filters.status;
    }

    return params;
  }, [
    debouncedSearch,
    filters.expert,
    filters.status,
  ]);

  // Fetch data from server
  const fetchData = useCallback(async () => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    // Cancel any previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller for this request
    abortControllerRef.current = new AbortController();

    try {
      setIsLoading(true);
      const queryParams = buildQueryParams();

      const result = await pageApiHelper.get(
        "expert-payouts/create",
        queryParams,
        token,
        {},
        abortControllerRef.current.signal
      );

      if (result.success) {
        const bookingsData = result.data?.data?.expertPayouts || [];

        setData(bookingsData);
      }
    } catch (err) {
      // console.error("Error fetching bookings:", err);
    } finally {
      setIsLoading(false);
    }
  }, [token, buildQueryParams]);

  // Fetch data when dependencies change
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Reset to first page when filters change (not needed for non-paginated view but kept for consistency)
  useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, [debouncedSearch, filters.status, filters.dateFrom, filters.dateTo]);

  // Handle filter changes from TableFilters component
  const handleFiltersChange = useCallback((newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  }, []);

  // Handle Payout Processing
  const handlePayout = useCallback(
    async () => {
      if (!token) return;
      const queryParams = buildQueryParams();

      setPaymentProcessing(true);
      try {
        const bulkResult = await pageApiHelper.post(
          "expert-payouts/create",
          queryParams,
          token
        );

        if (bulkResult) {
          if (!bulkResult.success) {
            toast.error(bulkResult?.data?.message || "Something went wrong");
          }

          if (bulkResult.success) {
            toast.success("Payout processed successfully");

            await fetchData()
          }
        }


      } catch (error) {
        toast.error(error.message || "Something went wrong");
        // optional: show notification
      } finally {
        setPaymentProcessing(false);
      }

    }, [token, buildQueryParams, fetchData]
  );

  // Show confirmation dialog
  const handlePayoutClick = useCallback(() => {
    setConfirmDialog({
      open: true,
    });
  }, []);

  // Handle confirmation dialog close
  const handleCloseConfirmDialog = useCallback(() => {
    setConfirmDialog((prev) => ({ ...prev, open: false }));
  }, []);

  // Handle confirmation - actually process the payout
  const handleConfirmPayout = useCallback(() => {
    handleCloseConfirmDialog();
    handlePayout();
  }, [handlePayout, handleCloseConfirmDialog]);

  const columns = useMemo(
    () => [
      columnHelper.accessor("expertId", {
        header: "SN#",
        cell: ({ row }) => <Typography>{row.index + 1}</Typography>,
      }),
      columnHelper.accessor("expert.name", {
        header: "Expert Name",
        cell: ({ row }) =>
          <div className="flex flex-col">
            <Typography className="text-wrap w-[250px]">
              {row.original.expert.name}
            </Typography>
            <Typography variant="body2" className="text-wrap w-[200px] text-gray-500">
              {row.original.expert.email}
            </Typography>
          </div>

      }),
      columnHelper.accessor("expert.stripeAccountId", {
        header: "Account No",
        cell: ({ row }) =>
          <div className="flex flex-col">
            <Typography className="text-wrap w-[250px]">
              {row.original.expert.stripeAccountId}
            </Typography>
            {row.original.expert.stripeAccountId && (
              <Chip
                variant="tonal"
                label={stripeAccountStatusLabel(row.original.expert.stripeOnboardingComplete)}
                size="small"
                color={stripeAccountStatusColor(row.original.expert.stripeOnboardingComplete)}
                className="capitalize w-max"
              />
            )}
          </div>
      }),
      columnHelper.accessor("totalPayableAmount", {
        header: () => (
          <div className="text-center">
            Total Payable Amount
          </div>
        ),
        cell: ({ row }) => (
          <Typography className="text-center">
            {row.original.totalPayableAmount}
          </Typography>
        ),
      }),
      columnHelper.accessor("bookingCount", {
        header: () => (
          <div className="text-center">
            Booking Count
          </div>
        ),
        cell: ({ row }) => (
          <Typography className="text-center">
            {row.original.bookingCount}
          </Typography>
        ),
      })
    ],
    []
  );

  // Compute totals for footer
  const totals = useMemo(() => {
    return {
      totalPayableAmount: data.reduce(
        (sum, item) => sum + (Number(item.totalPayableAmount) || 0),
        0
      ),
      bookingCount: data.reduce(
        (sum, item) => sum + (Number(item.bookingCount) || 0),
        0
      ),
    };
  }, [data]);

  const table = useReactTable({
    data,
    columns,
    // state: {
    //   sorting,
    //   pagination,
    // },
    // Server-side pagination - disabled but kept for structure
    manualPagination: false,
    manualSorting: false,
    pageCount: -1,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <ProtectedRouteURL
      actions={["read", "update", "create", "delete"]}
      subject="Booking"
    >
      <Card>
        <CardHeader title="New Payout" className="pbe-4" />
        <TableFilters filters={filters} onFiltersChange={handleFiltersChange} />
        <div className="overflow-x-auto">
          <div className="sm:flex sm:justify-between items-center px-4 pb-2 gap-2">
            <p className="text-lg">Total to be paid: {totals.totalPayableAmount.toLocaleString()} ({totals.bookingCount.toLocaleString()})</p>
            <div>
              <Button
                variant="contained"
                color="primary"
                onClick={handlePayoutClick}
                disabled={paymentProcessing || totals.totalPayableAmount === 0}
              >
                {paymentProcessing ? (
                  <div className="flex items-center">
                    <LoaderIcon size={16} />
                    <span className="ml-2">Processing...</span>
                  </div>
                ) : (
                  "Process Payout"
                )}
              </Button>
            </div>

          </div>
          <table className={tableStyles.table}>
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th key={header.id}>
                      {header.isPlaceholder ? null : (
                        <>
                          <div
                            className={classnames({
                              "flex items-center": header.column.getIsSorted(),
                              "cursor-pointer select-none":
                                header.column.getCanSort(),
                            })}
                            onClick={header.column.getToggleSortingHandler()}
                          >
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                            {{
                              asc: <i className="tabler-chevron-up text-xl" />,
                              desc: (
                                <i className="tabler-chevron-down text-xl" />
                              ),
                            }[header.column.getIsSorted()] ?? null}
                          </div>
                        </>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            {isLoading ? (
              <tbody>
                <tr>
                  <td
                    colSpan={table.getVisibleFlatColumns().length}
                    className="text-center"
                  >
                    <div className="flex justify-center items-center py-8">
                      <LoaderIcon size={24} />
                      <span className="ml-2">Loading...</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            ) : data.length === 0 ? (
              <tbody>
                <tr>
                  <td
                    colSpan={table.getVisibleFlatColumns().length}
                    className="text-center"
                  >
                    No data available
                  </td>
                </tr>
              </tbody>
            ) : (
              <>
                <tbody>
                  {table.getRowModel().rows.map((row) => {
                    return (
                      <tr
                        key={row.id}
                        className={classnames({
                          selected: row.getIsSelected(),
                        })}
                      >
                        {row.getVisibleCells().map((cell) => (
                          <td key={cell.id}>
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            )}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <td className="p-4 text-warning" colSpan={5}>
                      ***Only Verified account get payment.
                    </td>
                  </tr>
                </tfoot>
              </>
            )}
          </table>
        </div>
      </Card>

      {/* Confirmation Dialog */}
      <PayoutConfirmDialog
        dialogData={confirmDialog}
        handleCloseDialog={handleCloseConfirmDialog}
        handleConfirm={handleConfirmPayout}
      />
    </ProtectedRouteURL>
  );
};

export default ListTable;
