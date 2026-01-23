// Next Imports
import { getServerSession } from "next-auth/next";

import Grid from "@mui/material/Grid2";

import { authOptions } from "@/libs/auth";

import pageApiHelper from "@/utils/pageApiHelper";

import ComponentsEdit from "@/views/apps/components/edit/index.jsx";

const getUserData = async (id) => {
  // Vars
  const session = await getServerSession(authOptions);

  if (session.accessToken) {
    try {
      // Fetching the categories data
      const result = await pageApiHelper.get(


        `components/${id}`,

        
        {},
        session.accessToken,
      );

      

      if (result.success && result?.data?.data) {
        return result.data.data;
      }

      return null;
    } catch (error) {
      // console.error('Error fetching categories:', error);

      return null;
    }
  }

  return null;
};

export const metadata = {
  title: "User Detail's - AskValor",
};

const UserApp = async ({ params }) => {
  const { id } = await params;
  const res = await getUserData(id);
  const comp = res?.component || [];

   //console.log(comp)

  return <ComponentsEdit comp={comp} />;
};

export default UserApp;
