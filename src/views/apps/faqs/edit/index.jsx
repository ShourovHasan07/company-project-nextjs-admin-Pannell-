"use client";

// MUI Imports
import Grid from "@mui/material/Grid2";

import FaqsEditForm from "./FaqsEditForm";

const FaqsEdit = ({ editFaqsData, FaqsDataByID }) => {
  return (
    <Grid container>
      <Grid size={{ xs: 12 }}>
        <FaqsEditForm tableData={editFaqsData} FaqsDataByID={FaqsDataByID} />
      </Grid>
    </Grid>
  );
};

export default FaqsEdit;
