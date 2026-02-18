"use client";

// MUI Imports
import Grid from "@mui/material/Grid2";

import EditForm from "./EditForm";

const TypeEdit = ({ TypeData, roles }) => {
  return (
    <Grid container>
      <Grid size={{ xs: 12 }}>
        <EditForm TypeData={TypeData}  />
      </Grid>
    </Grid>
  );
};

export default TypeEdit;
