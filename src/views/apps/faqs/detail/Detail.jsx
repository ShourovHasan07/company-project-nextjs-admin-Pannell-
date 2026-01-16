"use client";

// MUI Imports
import Image from "next/image";

import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid2";
import CardHeader from "@mui/material/CardHeader";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";

import { activeStatusLabel, activeStatusColor } from "@/utils/helpers";
import { formattedDate } from "@/utils/formatters";
import NotFound from "@/components/NotFound";

const Detail = ({ faq }) => {
  //if 404
  if (!faq || Object.keys(faq).length === 0) {
    return (
      <NotFound
        title="Client  Not Found"
        message="Sorry, we could not find the client you requested."
        buttonLabel="Back to Page"
        redirectPath="/faqs"
      />
    );
  }

  return (
    <Card className="mb-4">
      <CardHeader title="Faq Info" />
      <CardContent>
        <Grid size={{ xs: 12 }}>
          <div className="w-full overflow-x-auto">
            <table className="w-full table-auto border-collapse">
              <tbody>
                <tr className="text-left">
                  <th className="border px-4 py-2 w-1/5">ID</th>
                  <td className="border px-4 py-2 w-4/5">{faq.id}</td>
                </tr>
                <tr className="text-left">
                  <th className="border px-4 py-2 w-1/5">Question</th>
                  <td className="border px-4 py-2 w-4/5">{faq.question}</td>
                </tr>
                <tr className="text-left">
                  <th className="border px-4 py-2 w-1/5">Answer</th>
                  <td className="border px-4 py-2 w-4/5">{faq.answer}</td>
                </tr>
                <tr className="text-left">
                  <th className="border px-4 py-2 w-1/5">Category</th>
                  <td className="border px-4 py-2 w-4/5">{faq?.faq_category.name || ''}</td>
                </tr>
                <tr className="text-left">
                  <th className="border px-4 py-2 w-1/5">Status</th>
                  <td className="border px-4 py-2 w-4/5">
                    <Chip
                      variant="tonal"
                      label={activeStatusLabel(faq.status)}
                      size="small"
                      color={activeStatusColor(faq.status)}
                      className="capitalize"
                    />
                  </td>
                </tr>

                <tr className="text-left">
                  <th className="border px-4 py-2 w-1/5">CreatedAt</th>
                  <td className="border px-4 py-2 w-4/5">
                    {formattedDate(faq.createdAt)}
                  </td>
                </tr>
                <tr className="text-left">
                  <th className="border px-4 py-2 w-1/5">UpdatedAt</th>
                  <td className="border px-4 py-2 w-4/5">
                    {formattedDate(faq.updatedAt)}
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

export default Detail;
