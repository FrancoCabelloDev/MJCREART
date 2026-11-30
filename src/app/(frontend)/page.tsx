import Home from "../../features/home/Home";
import { getPublicCompany, getPublicServices } from "../../features/company/getPublicCompany";
import { getPublicCatalog } from "../../features/catalog/getPublicCatalog";

export const dynamic = "force-dynamic";
export default async function Page() {
  const [{ products }, company, services] = await Promise.all([getPublicCatalog(), getPublicCompany(), getPublicServices()]);
  return <Home products={products} company={company} services={services}/>;
}
