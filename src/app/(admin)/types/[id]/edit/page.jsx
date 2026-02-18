import { getServerSession } from "next-auth/next";

import { authOptions } from "@/libs/auth";

// Component Imports
import TypeEdit from "@/views/apps/types/edit/index";
import pageApiHelper from "@/utils/pageApiHelper";

const getAdminData = async (id) => {
 


  // Vars
  const session = await getServerSession(authOptions);

  if (session.accessToken) {
    try {
      // Fetching the categories data
      const result = await pageApiHelper.get(
        `types/${id}`,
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
  title: "Admins - AskValor",
};

const ExpertEditApp = async ({ params }) => {
  const { id } = await params;
  const res = await getAdminData(id);
  const TypeData = res?.data?.data || {};

  


 

  return <TypeEdit TypeData={TypeData}  />;
};

export default ExpertEditApp;
