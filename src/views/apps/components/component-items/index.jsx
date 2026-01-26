// MUI Imports
import Grid from "@mui/material/Grid2";

import ComponentInfo from "./ComponentInfo";
import FormList from "./FormList";

const ComponentsItemsList = ({ data }) => {
  return (
    <Grid container>
      <Grid size={{ xs: 12 }}>
        <ComponentInfo component={data?.component || {}} />
      </Grid>
      <Grid size={{ xs: 12 }}>

        <FormList
          componentItems={data?.component?.component_items || []}
          pages={data?.pages || []}
        />
      </Grid>
    </Grid>
  );
};

export default ComponentsItemsList;
