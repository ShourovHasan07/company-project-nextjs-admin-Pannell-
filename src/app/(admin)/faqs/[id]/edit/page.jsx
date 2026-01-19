import { getServerSession } from "next-auth/next";

import { authOptions } from "@/libs/auth";
import apiHelper from "@/utils/apiHelper";

// Component Imports
import FaqsEdit from "@/views/apps/faqs/edit";
import pageApiHelper from "@/utils/pageApiHelper";

const getFaqsData = async (id) => {
  // Vars
  const session = await getServerSession(authOptions);

  if (session?.accessToken) {
    try {
      // Fetching the categories data
      const result = await pageApiHelper.get(
        `faqs/${id}`,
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



const getCategoriesData = async () => {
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




export const metadata = {
  title: "Faq Edit - AskValor",
};

const FaqsEditApp = async ({ params }) => {
  const { id } = await params;
  const  { data } = await getCategoriesData(id);



  const res = await getFaqsData(id);

  


  const FaqsDataByID = res?.data?.faq || [];


 

 ;

  return <FaqsEdit editFaqsData={data} FaqsDataByID={FaqsDataByID} />;
};

export default FaqsEditApp;
