"use client";
import { useState, useEffect } from "react";

import Link from "next/link";

import { useParams } from "next/navigation";

import { useSession } from "next-auth/react";

// MUI Imports
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid2";
import Button from "@mui/material/Button";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";

import { transactionStatusLabel, transactionStatusColor } from "@/utils/helpers";
import { formattedDate } from "@/utils/formatters";

import pageApiHelper from "@/utils/pageApiHelper";

const PayoutInfo = () => {
  const params = useParams();
  const id = params.id;

  const { data: session } = useSession();
  const token = session?.accessToken;

  const [payout, setPayout] = useState(null)


  useEffect(() => {
    const fetchPayout = async () => {
      try {
        const { data } = await pageApiHelper.get(
          `expert-payouts/${id}`,
          {},
          token
        );
        if (data?.success) {
          setPayout(data?.payout)
        }
      } catch (error) {
        // console.error("Failed to fetch permissions", error);
      }
    };

    if (token) fetchPayout();
  }, [token, id]);

  return (
    <Card className="mb-4">
      <div className="flex items-center justify-between px-6 pt-6">
        <h2 className="text-lg font-semibold">Batch Info</h2>
        <Button
          variant="tonal"
          color="error"
          component={Link}
          href={"/expert-payouts"}
        >
          Payout List
        </Button>
      </div>
      <CardContent className="pt-2">
        <Grid size={{ xs: 12 }}>
          <div className="w-full overflow-x-auto">
            <table className="w-full table-auto border-collapse">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border px-4 py-2">ID</th>
                  <th className="border px-4 py-2">Batch No</th>
                  <th className="border px-4 py-2">Total Amount</th>
                  <th className="border px-4 py-2">Status</th>
                  <th className="border px-4 py-2">Created By</th>
                  <th className="border px-4 py-2">Created At</th>
                  <th className="border px-4 py-2">Updated At</th>
                </tr>
              </thead>
              <tbody>
                {payout ? (
                  <tr>
                    <td className="border px-4 py-2">{payout.id}</td>
                    <td className="border px-4 py-2">{payout.batchNo}</td>
                    <td className="border px-4 py-2 text-center">{payout.totalAmount}</td>
                    <td className="border px-4 py-2 text-center">
                      <Chip
                        variant="tonal"
                        label={transactionStatusLabel(payout.status)}
                        size="small"
                        color={transactionStatusColor(payout.status)}
                        className="capitalize"
                      />
                    </td>
                    <td className="border px-4 py-2">{payout?.admin?.name || ''}</td>
                    <td className="border px-4 py-2">
                      {formattedDate(payout.createdAt)}
                    </td>
                    <td className="border px-4 py-2">
                      {formattedDate(payout.updatedAt)}
                    </td>
                  </tr>) : (
                  <tr>
                    <td className="border px-4 py-2 text-center" colSpan={7}>
                      Loading...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default PayoutInfo;
