"use client";

// React Imports
import { useState, useMemo, useEffect, useCallback, useRef } from "react";

import { useParams, useRouter } from "next/navigation";

import { useSession } from "next-auth/react";

// MUI Imports
import Card from "@mui/material/Card";
import CardHeader from "@mui/material/CardHeader";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import TablePagination from "@mui/material/TablePagination";
import Tooltip from "@mui/material/Tooltip";

import { toast } from "react-toastify";

// Third-party Imports
import classnames from "classnames";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
} from "@tanstack/react-table";

import LoaderIcon from "@/components/common/Loader";
import ConfirmDisbursementDialog from "@components/dialogs/ConfirmDisbursementDialog";
import DisbursementFailedDialog from "@components/dialogs/DisbursementFailedDialog";

import { payoutStatusLabel, payoutStatusColor } from "@/utils/helpers";
import { formattedDate } from "@/utils/formatters";

import pageApiHelper from "@/utils/pageApiHelper";

// Component Imports
import TablePaginationComponent from "@components/TablePaginationServer";

// Style Imports
import tableStyles from "@core/styles/table.module.css";

import { useAbility, useAbilityLoading } from '@/contexts/AbilityContext';
import LayoutLoader from "@/components/common/LayoutLoader";
import ProtectedRouteURL from "@/components/casl/ProtectedRoute";

// Column Definitions
const columnHelper = createColumnHelper();


const ListTable = () => {
  const params = useParams();
  const id = params.id;

  const ability = useAbility();
  const isAbilityLoading = useAbilityLoading();
  const router = useRouter();

  // Session
  const { data: session } = useSession();
  const token = session?.accessToken;
  const abortControllerRef = useRef(null);

  // States for data
  const [data, setData] = useState([]);
  // Pagination state
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const [paginationMeta, setPaginationMeta] = useState({
    totalCount: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  // Sorting state
  const [sorting, setSorting] = useState([]);

  // Loading and error states
  const [isLoading, setIsLoading] = useState(true);

  // Loader state for actions
  const [loadingProcess, setLoadingProcess] = useState(false);

  const [dialogOpen, setDialogOpen] = useState({
    open: false,
    id: null,
  });

  const [failedDialogOpen, setFailedDialogOpen] = useState({
    open: false,
    text: null,
    account_no: null,
  });

  // Build query params for API
  const buildQueryParams = useCallback(() => {
    const params = {
      page: pagination.pageIndex + 1,
      pageSize: pagination.pageSize,
    };

    // Add sorting
    if (sorting.length > 0) {
      params.sortBy = sorting[0].id;
      params.sortOrder = sorting[0].desc ? "DESC" : "ASC";
    }

    return params;
  }, [
    pagination.pageIndex,
    pagination.pageSize,
    sorting,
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
        `expert-payouts/${id}/payments`,
        queryParams,
        token,
        {},
        abortControllerRef.current.signal
      );

      if (result.success) {
        const expertsData = result.data?.data?.payments || [];
        const paginationData = result.data?.data?.pagination || {};

        setData(expertsData);
        setPaginationMeta({
          totalCount: paginationData.totalCount || 0,
          totalPages: paginationData.totalPages || 0,
          hasNextPage: paginationData.hasNextPage || false,
          hasPreviousPage: paginationData.hasPreviousPage || false,
        });
      } else if (result.status === 499) {
        // Request was cancelled - ignore silently
        return;
      }
    } catch (err) {
      // console.error("Error fetching experts:", err);
    } finally {
      setIsLoading(false);
    }
  }, [token, buildQueryParams, id]);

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

  const handleDisbursement = async (itemId) => {
    try {
      setLoadingProcess(true);

      const endpoint = `expert-payouts/${id}/payments/${itemId}/disburse`;

      // call the delete API
      const res = await pageApiHelper.post(endpoint, {}, token);

      if (!res?.success) {
        toast.error(res?.data?.message);
      }

      // Update the data state after successful deletion
      if (res?.success && res?.data?.success) {
        setData((prevData) => prevData.filter((item) => item.id !== itemId));

        toast.success("Disburse successfully");
        // Refresh data after deletion
        fetchData();
      }

    } catch (error) {
      // console.error('Delete failed:', error);
      // Show error in toast
      toast.error(error.message);
    } finally {
      setLoadingProcess(false);

      setDialogOpen((prevState) => ({
        ...prevState,
        open: !prevState.open,
      }));

    }
  };

  const columns = useMemo(
    () => [
      columnHelper.accessor("action", {
        header: "Action",
        cell: ({ row }) => (
          ['pending', 'failed'].includes(row.original.status) && (<div className="text-wrap">
            <Tooltip title="Disburse Payment" arrow placement="top">
              <IconButton
                onClick={() =>
                  setDialogOpen((prevState) => ({
                    ...prevState,
                    open: !prevState.open,
                    id: row.original.id,
                  }))
                }
              >
                <i className="tabler-send text-primary" />
              </IconButton>
            </Tooltip>
          </div>
          )
        ),
        enableSorting: false,
      }),
      columnHelper.accessor("id", {
        header: "ID",
        cell: ({ row }) => <Typography>{row.original.id}</Typography>,
      }),
      columnHelper.accessor("name", {
        header: "Expert",
        cell: ({ row }) => (
          <Typography className="text-wrap w-[200px]">
            {row.original?.expert?.name || ''}
          </Typography>
        ),
      }),
      columnHelper.accessor("stripeAccountId", {
        header: "Account No",
        cell: ({ row }) => (
          <Typography className="text-wrap">
            {row.original.stripeAccountId}
          </Typography>
        ),
      }),
      columnHelper.accessor("amount", {
        header: "Amount",
        cell: ({ row }) => (
          <Typography className="text-wrap">
            {row.original.amount} ({row.original.bookingCount})
          </Typography>
        ),
      }),
      columnHelper.accessor("status", {
        header: "Status",
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            <Chip
              variant="tonal"
              label={payoutStatusLabel(row.original.status)}
              size="small"
              color={payoutStatusColor(row.original.status)}
              className="capitalize"
            />

            {row.original.status == 'failed' && (
              <IconButton
                onClick={() =>
                  setFailedDialogOpen((prevState) => ({
                    ...prevState,
                    open: !prevState.open,
                    text: row.original.failedReason,
                    account_no: row.original.stripeAccountId,
                  }))
                }
                className="outline"
              >
                <i className="tabler-eye text-info" />
              </IconButton>
            )}
          </div>
        ),
      }),
      columnHelper.accessor("stripeTransferId", {
        header: "Transferred ID",
        cell: ({ row }) => (
          <Typography className="text-wrap flex flex-col gap-1">
            <span>{row.original.stripeTransferId}</span>
            <span className="text-xs">{row.original?.disbursedAt ? formattedDate(row.original.disbursedAt) : ''}</span>
          </Typography>
        ),
      }),
    ],
    []
  );

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      pagination,
    },
    // Server-side pagination
    manualPagination: true,
    manualSorting: true,
    pageCount: paginationMeta.totalPages,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <>
      <Card>
        <CardHeader title="Payment List" className="pbe-4" />
        <div className="overflow-x-auto">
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
                              header.getContext(),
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
                            cell.getContext(),
                          )}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            )}
          </table>
        </div>
        <TablePagination
          component={() => (
            <TablePaginationComponent
              table={table}
              totalCount={paginationMeta.totalCount}
            />
          )}
          count={paginationMeta.totalCount}
          rowsPerPage={pagination.pageSize}
          page={pagination.pageIndex}
          onPageChange={(_, page) => {
            setPagination((prev) => ({ ...prev, pageIndex: page }));
          }}
          onRowsPerPageChange={(e) => {
            setPagination({
              pageIndex: 0,
              pageSize: Number(e.target.value),
            });
          }}
        />
      </Card>

      <ConfirmDisbursementDialog
        dialogData={dialogOpen}
        handleCloseDialog={() =>
          setDialogOpen((prevState) => ({
            ...prevState,
            open: !prevState.open,
            id: null,
          }))
        }
        handleDisbursement={() => {
          handleDisbursement(dialogOpen.id);
        }}
        loadingProcess={loadingProcess}
      />

      <DisbursementFailedDialog
        dialogData={failedDialogOpen}
        handleCloseDialog={() =>
          setFailedDialogOpen((prevState) => ({
            ...prevState,
            open: !prevState.open,
            text: null,
            account_no: null,
          }))
        }
      />
    </>
  );
};

export default ListTable;
