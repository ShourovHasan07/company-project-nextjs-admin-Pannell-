"use client";

// MUI Imports
import Grid from "@mui/material/Grid2";

import EditForm from "./EditForm";

const WatchPlatformsEdit = ({ adminData, types }) => {
  return (
    <Grid container>
      <Grid size={{ xs: 12 }}>
        <EditForm adminData={adminData} types={types} />
      </Grid>
    </Grid>
  );
};

export default WatchPlatformsEdit;
