import { getServerSession } from "next-auth/next";

import { authOptions } from "@/libs/auth";

// Component Imports
import MoodEdit from "@/views/apps/moods/edit/index";
import pageApiHelper from "@/utils/pageApiHelper";

const getMoodOptions = async (id) => {



  // Vars
  const session = await getServerSession(authOptions);

  if (session.accessToken) {
    try {
      // Fetching the categories data
      const result = await pageApiHelper.get(
        `moods/${id}`,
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



export const metadata = {
  title: "Moods  - AskValor",
};

const MoodEditApp = async ({ params }) => {
  const { id } = await params;
  const result = await getMoodOptions(id);
  const MoodData = result?.data  || [];

  //console.log("mood get by  id ",MoodData)

 




  return <MoodEdit MoodData={MoodData}  />;
};

export default MoodEditApp;
