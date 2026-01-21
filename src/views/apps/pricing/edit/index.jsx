"use client";

// MUI Imports
import Grid from "@mui/material/Grid2";

import EditForm from "./EditForm";

const PricingEdit = ({ pricing }) => {
  return (
    <Grid container>
      <Grid size={{ xs: 12 }}>
        <EditForm pricing={pricing}  />
      </Grid>
    </Grid>
  );
};

export default PricingEdit ;
