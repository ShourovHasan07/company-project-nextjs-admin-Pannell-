"use client";

import Link from "next/link"

// MUI Imports
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid2";
import CardHeader from "@mui/material/CardHeader";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";

import { activeStatusLabel, activeStatusColor } from "@/utils/helpers";
import { formattedDate } from "@/utils/formatters";

const ComponentInfo = ({ component }) => {
  return (
    <Card className="mb-4">
      <div className="flex items-center justify-between px-6 pt-6">
        <h2 className="text-lg font-semibold">Component Info</h2>
        <Button
          variant="tonal"
          color="error"
          component={Link}
          href={"/components"}
        >
          Back
        </Button>
      </div>

      <CardContent>
        <Grid size={{ xs: 12 }}>
          <div className="w-full overflow-x-auto">
            <table className="w-full table-auto border-collapse">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border px-4 py-2">ID</th>
                  <th className="border px-4 py-2">Title</th>
                  <th className="border px-4 py-2">Status</th>
                  <th className="border px-4 py-2">Created At</th>
                  <th className="border px-4 py-2">Updated At</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border px-4 py-2">{component.id}</td>
                  <td className="border px-4 py-2">{component.title}</td>
                  <td className="border px-4 py-2 text-center">
                    <Chip
                      variant="tonal"
                      label={activeStatusLabel(component.status)}
                      size="small"
                      color={activeStatusColor(component.status)}
                      className="capitalize"
                    />
                  </td>
                  <td className="border px-4 py-2">
                    {formattedDate(component.createdAt)}
                  </td>
                  <td className="border px-4 py-2">
                    {formattedDate(component.updatedAt)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default ComponentInfo;
