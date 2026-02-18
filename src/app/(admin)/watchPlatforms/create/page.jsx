// Component Imports
import { getServerSession } from "next-auth";

import WatchPlatformsCreate from "@/views/apps/watchPlatforms/create/index";

// Component Imports

import ExpertList from "@/views/apps/experts/list";

import { authOptions } from "@/libs/auth";
import pageApiHelper from "@/utils/pageApiHelper";

export const metadata = {
  title: "Genre - AskValor",
};

const getAdminOptions = async () => {
  const session = await getServerSession(authOptions);

  if (session?.accessToken) {
    try {
      const result = await pageApiHelper.get(
        "types",

         { pageSize: 200 },
       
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



const GenreApp = async () => {
  const result = await getAdminOptions();
  const createOptionData = result?.data?.items || [];

  //console.log("createOptionData",createOptionData)

  return <WatchPlatformsCreate createOptionData={createOptionData} />;
};

export default GenreApp;
