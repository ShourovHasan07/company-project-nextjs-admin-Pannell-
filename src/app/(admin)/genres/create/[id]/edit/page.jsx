import { getServerSession } from "next-auth/next";

import { authOptions } from "@/libs/auth";

// Component Imports
import GenreEdit from "@/views/apps/genres/edit/index";
import pageApiHelper from "@/utils/pageApiHelper";

const getAdminData = async (id) => {



  // Vars
  const session = await getServerSession(authOptions);

  if (session.accessToken) {
    try {
      // Fetching the categories data
      const result = await pageApiHelper.get(
        `genres/${id}`,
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
        "roles",
        { status: "active" },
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




  const roles = result?.data.items
    || [];




  return <GenreEdit adminData={adminData} roles={roles} />;
};

export default ExpertEditApp;
