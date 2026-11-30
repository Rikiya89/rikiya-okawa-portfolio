import ClientWorksPageJp from "@/components/clientworks/main/ClientWorksPageJp";
import { jpClientProjects } from "@/lib/clientProjectsJp";

export default function Page() {
  return <ClientWorksPageJp projects={jpClientProjects} />;
}
