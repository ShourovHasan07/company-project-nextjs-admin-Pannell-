// MUI Imports
import Grid from "@mui/material/Grid2";

// Component Imports
 import PricingDetail from "./PricingDetail"

const PricingDetails = ({ pricing }) => {
  return (
    <Grid container>
      <Grid size={{ xs: 12 }}>
        <PricingDetail pricing={pricing}  />
      </Grid>
    </Grid>
  );
};

export default PricingDetails;
