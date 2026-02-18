"use client";

// MUI Imports
import Grid from "@mui/material/Grid2";

import EditForm from "./EditForm";

const MoodEdit = ({ MoodData, }) => {
  return (
    <Grid container>
      <Grid size={{ xs: 12 }}>
        <EditForm MoodData={MoodData}  />
      </Grid>
    </Grid>
  );
};

export default MoodEdit;
