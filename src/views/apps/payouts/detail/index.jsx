"use client";

// React Imports
import { useState } from "react";

// MUI Imports
import Grid from "@mui/material/Grid2";

import PayoutInfo from "./PayoutInfo";
import FormList from "./FormList";

const ExpertPayout = () => {
  return (
    <Grid container>
      <Grid size={{ xs: 12 }}>
        <PayoutInfo />
        <FormList />
      </Grid>
    </Grid>
  );
};

export default ExpertPayout;
