"use client";

// MUI Imports
import Grid from "@mui/material/Grid2";

import EditForm from "./EditForm";

const ComponentsEdit = ({ comp }) => {
  return (
    <Grid container>
      <Grid size={{ xs: 12 }}>
        <EditForm comp={comp} />
      </Grid>
    </Grid>
  );
};

export default ComponentsEdit ;
