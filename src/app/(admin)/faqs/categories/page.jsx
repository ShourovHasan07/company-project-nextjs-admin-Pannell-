// Component Imports
import { getServerSession } from "next-auth";

import { authOptions } from "@/libs/auth";

import List from "@/views/apps/faq-categories";
import pageApiHelper from "@/utils/pageApiHelper";

export const metadata = {
  title: "FAQ Categories - AskValor",
};

const getData = async () => {
  const session = await getServerSession(authOptions);

  if (session?.accessToken) {
    try {
      // Fetching the languages data
      const result = await pageApiHelper.get(
        "faq-categories",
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

const ListApp = async () => {
  const { data } = await getData();

  return <List tData={data} />;
};

export default ListApp;
