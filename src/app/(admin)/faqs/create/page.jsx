// Component Imports
import { getServerSession } from "next-auth";



// Component Imports

import FaqsCreate from "@/views/apps/faqs/create";

import { authOptions } from "@/libs/auth";
import pageApiHelper from "@/utils/pageApiHelper";

export const metadata = {
  title: "Admins - AskValor",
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


const FaqsApp = async () => {
 const { data } = await getData();



  return <FaqsCreate createcategoriesData={data} />;
};

export default FaqsApp;
