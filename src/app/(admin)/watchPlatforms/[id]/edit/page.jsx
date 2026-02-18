import { getServerSession } from "next-auth/next";

import { authOptions } from "@/libs/auth";

// Component Imports
import WatchPlatformsEdit from "@/views/apps/watchPlatforms/edit/index";
import pageApiHelper from "@/utils/pageApiHelper";

const getAdminData = async (id) => {



  // Vars
  const session = await getServerSession(authOptions);

  if (session.accessToken) {
    try {
      // Fetching the categories data
      const result = await pageApiHelper.get(
        `watchPlatforms/${id}`,
        {},
        session.accessToken,
      );



      if (result.success) {
        return result;
      }

      return null;
    } catch (error) {
      return null;
    }
  }

  return null;
};

const getAdminOptions = async () => {
  const session = await getServerSession(authOptions);

  if (session?.accessToken) {
    try {
      const result = await pageApiHelper.get(
        "types",

         {},
        
        session.accessToken,
      );

      if (result.success) {
        return result.data;
      }

      return null;
    } catch (error) {
      return null;
    }
  }

  return null;
};

export const metadata = {
  title: "Admins - AskValor",
};

const ExpertEditApp = async ({ params }) => {
  const { id } = await params;
  const res = await getAdminData(id);
  const adminData = res?.data?.data || {};

  const result = await getAdminOptions();




  const types = result?.data?.items
    || [];

   
   //console.log("types Data in Edit  watch playwatch platfrom :", types);



  return <WatchPlatformsEdit adminData={adminData} types={types} />;
};

export default ExpertEditApp;
