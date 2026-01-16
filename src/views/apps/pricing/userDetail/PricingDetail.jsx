"use client";

// MUI Imports
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid2";
import CardHeader from "@mui/material/CardHeader";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";

import { activeStatusLabel, activeStatusColor } from "@/utils/helpers";
import { formattedDate } from "@/utils/formatters";
import NotFound from "@/components/NotFound";

const UserInfo = ({ pricing }) => {




  //if 404
  if (!pricing || Object.keys(pricing).length === 0) {
    return (
      <NotFound
        title="Client  Not Found"
        message="Sorry, we could not find the client you requested."
        buttonLabel="Back to Client List"
        redirectPath="/pricing"
      />
    );
  }

  return (
    <Card className="mb-4">
      <CardHeader title="Pricing  Info" />
      <CardContent>
        <Grid size={{ xs: 12 }}>
          <div className="w-full overflow-x-auto">
            <table className="w-full table-auto border-collapse">
              <tbody>
                <tr className="text-left">
                  <th className="border px-4 py-2 w-1/5">ID</th>
                  <td className="border px-4 py-2 w-4/5">{pricing.id}</td>
                </tr>
                <tr className="text-left">
                  <th className="border px-4 py-2 w-1/5">Title</th>
                  <td className="border px-4 py-2 w-4/5">{pricing.title}</td>
                </tr>
                <tr className="text-left">
                  <th className="border px-4 py-2 w-1/5">Price</th>
                  <td className="border px-4 py-2 w-4/5">{pricing.price}</td>
                </tr>
                <tr className="text-left">
                  <th className="border px-4 py-2 w-1/5">Time</th>
                  <td className="border px-4 py-2 w-4/5">{pricing.time}</td>
                </tr>

               <tr className="text-left">
  <th className="border px-4 py-2 w-1/5">Most Popular</th>
  <td className="border px-4 py-2 w-4/5">
    <Chip
      variant="tonal"
      label={pricing.mostPopular ? "Yes" : "No"}
      size="small"
      color={pricing.mostPopular ? "success" : "warning"}
      className="capitalize"
    />
  </td>
</tr>

                <tr className="text-left">
                  <th className="border px-4 py-2 w-1/5">Subtitle</th>
                  <td className="border px-4 py-2 w-4/5">{pricing.subtitle}</td>
                </tr>
                <tr className="text-left">
                  <th className="border px-4 py-2 w-1/5">Status</th>
                  <td className="border px-4 py-2 w-4/5">
                    <Chip
                      variant="tonal"
                      label={activeStatusLabel(pricing.status)}
                      size="small"
                      color={activeStatusColor(pricing.status)}
                      className="capitalize"
                    />
                  </td>
                </tr>

                <tr className="text-left">
                  <th className="border px-4 py-2 w-1/5">CreatedAt</th>
                  <td className="border px-4 py-2 w-4/5">
                    {formattedDate(pricing.createdAt)}
                  </td>
                </tr>
                <tr className="text-left">
                  <th className="border px-4 py-2 w-1/5">UpdatedAt</th>
                  <td className="border px-4 py-2 w-4/5">
                    {formattedDate(pricing.updatedAt)}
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

export default UserInfo;
