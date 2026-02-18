// Component Imports
import { getServerSession } from "next-auth";

import TypeCreate from "@/views/apps/types/create";

// Component Imports

import ExpertList from "@/views/apps/experts/list";

import { authOptions } from "@/libs/auth";
import pageApiHelper from "@/utils/pageApiHelper";

export const metadata = {
  title: "Types - AskValor",
};

const getAdminOptions = async () => {
  const session = await getServerSession(authOptions);

  if (session?.accessToken) {
    try {
      const result = await pageApiHelper.get(
        "types",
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

const AdminApp = async () => {
  const result = await getAdminOptions();
  const createOptionData = result?.data?.items || [];

  return <TypeCreate createOptionData={createOptionData} />;
};

export default AdminApp;
