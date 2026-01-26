import { getServerSession } from "next-auth/next";

import { authOptions } from "@/libs/auth";
import pageApiHelper from "@/utils/pageApiHelper";

// Component Imports
import ComponentsItemsList from "@/views/apps/components/component-items";

const getComponentsItemsData = async (id) => {
  // Vars
  const session = await getServerSession(authOptions);

  if (session?.accessToken) {
    try {
      // Fetching the categories data
      const result = await pageApiHelper.get(
        `components/${id}/component-items`,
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
  title: "Component Items - AskValor",
};

const ComponentsItemsApp = async ({ params }) => {
  // Vars
  const { id } = await params;
  const data = await getComponentsItemsData(id);

  return (
    <ComponentsItemsList data={data} />
  );
};

export default ComponentsItemsApp;
