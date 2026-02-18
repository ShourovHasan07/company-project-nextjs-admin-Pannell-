// Component Imports
import { getServerSession } from "next-auth";

import MoodCreate from "@/views/apps/moods/create";

// Component Imports

import ExpertList from "@/views/apps/experts/list";

import { authOptions } from "@/libs/auth";
import pageApiHelper from "@/utils/pageApiHelper";

export const metadata = {
  title: "Moods - AskValor",
};

const getAdminOptions = async () => {
  const session = await getServerSession(authOptions);

  if (session?.accessToken) {
    try {
      const result = await pageApiHelper.get(
        "moods",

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



const MoodApp = async () => {
  const result = await getAdminOptions();
  const createOptionData = result?.data?.items || [];

  //console.log("createOptionData",createOptionData)

  return <MoodCreate createOptionData={createOptionData} />;
};

export default MoodApp;
