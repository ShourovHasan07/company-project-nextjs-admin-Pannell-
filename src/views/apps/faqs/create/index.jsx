// MUI Imports
import Grid from "@mui/material/Grid2";

import CreateForm from "./CreateForm";

const FaqsCreate = ({ createcategoriesData }) => {
  return (
    <Grid container>
      <Grid size={{ xs: 12 }}>
        <CreateForm tableData={createcategoriesData} />
      </Grid>
    </Grid>
  );
};

export default FaqsCreate;
