import ClientWorksPage from "@/components/clientworks/main/ClientWorksPage";
import { enClientProjects } from "@/lib/clientProjectsEn";

export default function Page() {
  return <ClientWorksPage projects={enClientProjects} />;
}
