// Next Imports
import { getServerSession } from "next-auth/next";

import Grid from "@mui/material/Grid2";

import { authOptions } from "@/libs/auth";

import pageApiHelper from "@/utils/pageApiHelper";

import PricingDetails from "@/views/apps/pricing/userDetail";

const getUserData = async (id) => {
  // Vars
  const session = await getServerSession(authOptions);

  if (session.accessToken) {
    try {
      // Fetching the categories data
      const result = await pageApiHelper.get(


        `pricing/${id}`,

        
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
  const pricing = res?.pricing || [];

  

  return <PricingDetails pricing={pricing} />;

  
};

export default UserApp;
